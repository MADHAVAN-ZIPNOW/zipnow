"""Run by .github/workflows/mail.yml: e-mails one contact-form message to the company.

The logs of a public repository are public, so nothing about the visitor is ever printed.
The message is read from the event file, which keeps it out of the log's command and env lines.
"""
import json
import os
import smtplib
import sys
from email.message import EmailMessage


def build(form: dict, company: str) -> EmailMessage:
    mail = EmailMessage()
    mail["From"] = mail["To"] = company  # fixed receiver: visitors cannot choose it
    mail["Reply-To"] = form["email"]
    mail["Subject"] = f"ZipNow website: message from {form['name']}"
    mail.set_content(f"Name: {form['name']}\nEmail: {form['email']}\n\n{form['message']}")
    return mail


def main() -> None:
    try:
        user, password = os.environ["GMAIL_ADDRESS"], os.environ["GMAIL_APP_PASSWORD"].replace(" ", "")
        with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as f:
            mail = build(json.load(f)["inputs"], user)
        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30) as server:
            server.login(user, password)
            server.send_message(mail)
    except Exception as error:
        sys.exit(f"Mail was not sent: {type(error).__name__}")  # the type only, never the content
    print("Mail sent.")


if __name__ == "__main__":
    main()
