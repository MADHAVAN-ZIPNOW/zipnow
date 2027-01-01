"""ZipNow API: receives the website's contact form and e-mails it to the company.

Environment:
  MAIL_WEBHOOK_URL     address of the Google Apps Script relay (see mail_relay.gs)
  MAIL_WEBHOOK_SECRET  the same secret as inside the relay
  ALLOWED_ORIGINS      comma-separated website addresses that may call this API
"""
import os
import time
from collections import defaultdict, deque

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


def configured() -> bool:
    return bool(os.environ.get("MAIL_WEBHOOK_URL") and os.environ.get("MAIL_WEBHOOK_SECRET"))


def deliver(m: Message) -> bool:
    r = httpx.post(os.environ["MAIL_WEBHOOK_URL"], timeout=30, follow_redirects=True, json={
        "secret": os.environ["MAIL_WEBHOOK_SECRET"], "replyTo": m.email, "subject": f"ZipNow website: message from {m.name}",
        "body": f"Name: {m.name}\nEmail: {m.email}\n\n{m.message}"})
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
    except (httpx.HTTPError, ValueError):
        sent = False
    if not sent:
        raise HTTPException(502, "The message could not be sent.")
    return {"ok": True}
