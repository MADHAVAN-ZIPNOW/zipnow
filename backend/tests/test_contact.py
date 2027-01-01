import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import main  # noqa: E402

GOOD = {"name": "Asha", "email": "asha@example.com", "message": "Hello, I would like to talk."}


@pytest.fixture
def client(monkeypatch):
    main.recent.clear()
    monkeypatch.setenv("GH_MAIL_TOKEN", "t")
    sent = []
    monkeypatch.setattr(main, "deliver", lambda m: sent.append(m) or True)
    client = TestClient(main.app)
    client.sent = sent
    return client


def test_sends_a_message(client):
    assert client.post("/api/contact", json=GOOD).status_code == 200
    assert client.sent[0].email == "asha@example.com"


@pytest.mark.parametrize("bad", [{"email": "nope"}, {"name": "a\nBcc: x"}, {"message": "short"}])
def test_rejects_bad_input(client, bad):
    assert client.post("/api/contact", json={**GOOD, **bad}).status_code == 422
    assert not client.sent


def test_bots_are_ignored(client):
    assert client.post("/api/contact", json={**GOOD, "website": "spam"}).status_code == 200
    assert not client.sent


def test_rate_limit(client):
    codes = [client.post("/api/contact", json=GOOD).status_code for _ in range(main.LIMIT + 1)]
    assert codes[-1] == 429 and len(client.sent) == main.LIMIT


def test_says_when_mail_is_not_set_up(client, monkeypatch):
    monkeypatch.delenv("GH_MAIL_TOKEN")
    assert client.post("/api/contact", json=GOOD).status_code == 503
    assert client.get("/api/health").json() == {"ok": True, "mail": False}


def test_smtp_sends_to_the_company_only(monkeypatch):
    sent = []

    class Server:
        def __init__(self, *a, **k): pass
        def __enter__(self): return self
        def __exit__(self, *a): return False
        def starttls(self, context=None): pass
        def login(self, user, password): assert password == "abcdefgh"
        def send_message(self, mail): sent.append(mail)

    monkeypatch.setattr(main.smtplib, "SMTP", Server)
    monkeypatch.delenv("GH_MAIL_TOKEN", raising=False)
    monkeypatch.setenv("SMTP_USER", "company@example.com")
    monkeypatch.setenv("SMTP_PASSWORD", "abcd efgh")
    assert main.deliver(main.Message(**GOOD)) is True
    assert sent[0]["To"] == "company@example.com" and sent[0]["Reply-To"] == "asha@example.com"


def test_hands_the_message_to_github(monkeypatch):
    calls = []
    monkeypatch.setenv("GH_MAIL_TOKEN", "t")
    monkeypatch.setattr(main.httpx, "post", lambda url, **k: calls.append((url, k)) or main.httpx.Response(204))
    assert main.deliver(main.Message(**GOOD)) is True
    assert calls[0][0].endswith("/MADHAVAN-ZIPNOW/zipnow/actions/workflows/mail.yml/dispatches")
    assert calls[0][1]["json"]["inputs"]["email"] == "asha@example.com"


def test_the_job_mails_the_company_only():
    import send_mail
    mail = send_mail.build(GOOD, "company@example.com")
    assert mail["To"] == "company@example.com" and mail["Reply-To"] == "asha@example.com"
