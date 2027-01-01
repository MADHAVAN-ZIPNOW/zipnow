"""ZipNow API: receives the website's contact form and e-mails it to the company.

Mail goes through the relay script when MAIL_WEBHOOK_URL is set, otherwise by SMTP.
Render blocks SMTP ports on free web services, so SMTP needs a paid instance there.

Environment:
  SMTP_USER            Gmail address that sends the mail
  SMTP_PASSWORD        a Google app password (not the normal password)
  SMTP_HOST, SMTP_PORT default smtp-relay.brevo.com and 2525 (Render's free plan blocks 25, 465 and 587, not 2525)
  MAIL_FROM            sender address, verified in the mail service (default: SMTP_USER)
  CONTACT_TO           who receives the messages (default: SMTP_USER)
  MAIL_WEBHOOK_URL     address of the Google Apps Script relay (see mail_relay.gs)
  MAIL_WEBHOOK_SECRET  the same secret as inside the relay
  ALLOWED_ORIGINS      comma-separated website addresses that may call this API
"""
import os
import smtplib
import ssl
import time
from collections import defaultdict, deque
from email.message import EmailMessage

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(title="ZipNow API", docs_url=None, redoc_url=None)
origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:4173")
app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in origins.split(",")], allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

LIMIT, WINDOW = 5, 3600  # messages per visitor per hour
recent: dict[str, deque] = defaultdict(deque)


class Message(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=80, pattern=r"^[^\r\n]+$")
    email: str = Field(max_length=120, pattern=r"^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$")
    message: str = Field(min_length=10, max_length=3000)
    website: str = ""  # hidden field: people leave it empty, bots fill it


def uses_smtp() -> bool:
    return bool(os.environ.get("SMTP_USER") and os.environ.get("SMTP_PASSWORD"))


def configured() -> bool:
    return uses_smtp() or bool(os.environ.get("MAIL_WEBHOOK_URL") and os.environ.get("MAIL_WEBHOOK_SECRET"))


def deliver_smtp(m: Message, subject: str, body: str) -> bool:
    mail = EmailMessage()
    mail["From"] = os.environ.get("MAIL_FROM") or os.environ["SMTP_USER"]
    mail["To"] = os.environ.get("CONTACT_TO") or mail["From"]  # fixed receiver: visitors cannot choose it
    mail["Reply-To"] = m.email
    mail["Subject"] = subject
    mail.set_content(body)
    host, port = os.environ.get("SMTP_HOST", "smtp-relay.brevo.com"), int(os.environ.get("SMTP_PORT", "2525"))
    context = ssl.create_default_context()
    server = smtplib.SMTP_SSL(host, port, timeout=30, context=context) if port == 465 else smtplib.SMTP(host, port, timeout=30)
    with server:
        if port != 465:
            server.starttls(context=context)
        server.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"].replace(" ", ""))
        server.send_message(mail)
    return True


def deliver(m: Message) -> bool:
    subject, body = f"ZipNow website: message from {m.name}", f"Name: {m.name}\nEmail: {m.email}\n\n{m.message}"
    # the relay goes over HTTPS, which works on every plan, so it comes first when it is set up
    if not os.environ.get("MAIL_WEBHOOK_URL"):
        return deliver_smtp(m, subject, body)
    r = httpx.post(os.environ["MAIL_WEBHOOK_URL"], timeout=30, follow_redirects=True, json={
        "secret": os.environ["MAIL_WEBHOOK_SECRET"], "replyTo": m.email, "subject": subject, "body": body})
    return r.status_code == 200 and r.json().get("ok") is True


@app.get("/api/health")
def health():
    return {"ok": True, "mail": configured()}


@app.post("/api/contact")
def contact(m: Message, request: Request):
    if m.website:
        return {"ok": True}
    # Render adds the visitor's address as the last entry of X-Forwarded-For
    who = request.headers.get("x-forwarded-for", "").split(",")[-1].strip() or (request.client.host if request.client else "?")
    now, seen = time.time(), recent[who]
    while seen and now - seen[0] > WINDOW:
        seen.popleft()
    if len(seen) >= LIMIT:
        raise HTTPException(429, "Too many messages. Please try again later.")
    if not configured():
        raise HTTPException(503, "E-mail is not set up yet.")
    seen.append(now)
    try:
        sent = deliver(m)
    except (httpx.HTTPError, ValueError, OSError, smtplib.SMTPException):
        sent = False
    if not sent:
        raise HTTPException(502, "The message could not be sent.")
    return {"ok": True}
