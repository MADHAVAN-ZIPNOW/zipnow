"""ZipNow API: receives the website's contact form and e-mails it to the company.

Render's free plan blocks SMTP, so with GH_MAIL_TOKEN set the message is handed to a GitHub Actions
job (.github/workflows/mail.yml), which sends it by Gmail SMTP. Without it this API uses SMTP itself.

Environment:
  GH_MAIL_TOKEN        GitHub token allowed to run Actions in the website's repository
  GH_REPO              that repository (default MADHAVAN-ZIPNOW/zipnow)
  SMTP_USER            Gmail address that sends the mail
  SMTP_PASSWORD        a Google app password (not the normal password)
  SMTP_HOST, SMTP_PORT default smtp-relay.brevo.com and 2525 (Render's free plan blocks 25, 465 and 587, not 2525)
  MAIL_FROM            sender address, verified in the mail service (default: SMTP_USER)
  CONTACT_TO           who receives the messages (default: SMTP_USER)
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
    zn_hp: str = ""  # hidden field for bots; the name is meaningless so that browsers do not auto-fill it


def uses_smtp() -> bool:
    return bool(os.environ.get("SMTP_USER") and os.environ.get("SMTP_PASSWORD"))


def configured() -> bool:
    return uses_smtp() or bool(os.environ.get("GH_MAIL_TOKEN"))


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
    token = os.environ.get("GH_MAIL_TOKEN")
    if not token:
        return deliver_smtp(m, f"ZipNow website: message from {m.name}", f"Name: {m.name}\nEmail: {m.email}\n\n{m.message}")
    repo = os.environ.get("GH_REPO", "MADHAVAN-ZIPNOW/zipnow")
    r = httpx.post(f"https://api.github.com/repos/{repo}/actions/workflows/mail.yml/dispatches", timeout=30,
                   headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"},
                   json={"ref": "main", "inputs": {"name": m.name, "email": m.email, "message": m.message}})
    return r.status_code in (200, 204)


@app.get("/api/health")
def health():
    return {"ok": True, "mail": configured()}


@app.post("/api/contact")
def contact(m: Message, request: Request):
    if m.zn_hp:
        print("contact: dropped by the spam trap", flush=True)  # no visitor data in logs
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
