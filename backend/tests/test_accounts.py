from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app import dependencies
from app.clock import utc_now
from app.database import read_session
from app.main import app
from app.models import LoginSession, User

RIYA = {"name": "Riya Sharma", "email": "Riya@Example.com", "password": "correct horse"}


@pytest.fixture
def client(engine, write_session):
    """A browser that talks to our API, using the test database. It remembers cookies."""

    def read():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[read_session] = read
    app.dependency_overrides[dependencies.write_session] = lambda: write_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_signing_up_logs_you_in(client):
    assert client.get("/api/auth/me").json() is None

    response = client.post("/api/auth/signup", json=RIYA)

    assert response.status_code == 200
    me = client.get("/api/auth/me").json()
    assert me == {"id": 1, "name": "Riya Sharma", "email": "riya@example.com", "is_host": False}


def test_logging_out_ends_the_login_on_the_server(client):
    client.post("/api/auth/signup", json=RIYA)
    stolen_token = client.cookies["login_token"]

    client.post("/api/auth/logout")

    assert "login_token" not in client.cookies
    client.cookies.set("login_token", stolen_token)
    assert client.get("/api/auth/me").json() is None


def test_log_in(client):
    client.post("/api/auth/signup", json=RIYA)
    client.cookies.clear()

    login = {"email": " RIYA@example.com ", "password": "correct horse"}
    assert client.post("/api/auth/login", json=login).status_code == 200
    assert client.get("/api/auth/me").json()["name"] == "Riya Sharma"


@pytest.mark.parametrize("email", ["riya@example.com", "nobody@example.com"])
def test_a_wrong_login_gives_the_same_answer_for_every_email(client, email):
    client.post("/api/auth/signup", json=RIYA)
    client.cookies.clear()

    response = client.post("/api/auth/login", json={"email": email, "password": "wrong"})

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "wrong_login"
    assert "login_token" not in client.cookies


def test_an_email_can_have_only_one_account(client):
    client.post("/api/auth/signup", json=RIYA)

    again = client.post("/api/auth/signup", json=RIYA | {"email": "riya@EXAMPLE.com"})

    assert again.status_code == 409
    assert again.json()["error"]["code"] == "email_taken"


def test_check_email(client):
    client.post("/api/auth/signup", json=RIYA)

    known = client.post("/api/auth/check-email", json={"email": "riya@example.com"})
    unknown = client.post("/api/auth/check-email", json={"email": "new@example.com"})

    assert known.json() == {"has_account": True}
    assert unknown.json() == {"has_account": False}


def test_a_login_stops_working_when_it_expires(client, write_session):
    client.post("/api/auth/signup", json=RIYA)
    with write_session.begin() as session:
        session.execute(update(LoginSession).values(expires_at=utc_now() - timedelta(seconds=1)))

    assert client.get("/api/auth/me").json() is None


def test_the_database_never_holds_the_password_or_the_token(client, write_session):
    client.post("/api/auth/signup", json=RIYA)

    with write_session() as session:
        user = session.scalar(select(User))
        login = session.scalar(select(LoginSession))
    assert user.password_hash.startswith("$argon2id$")
    assert RIYA["password"] not in user.password_hash
    assert login.token_hash != client.cookies["login_token"]


def test_the_cookie_is_hidden_from_javascript(client):
    cookie = client.post("/api/auth/signup", json=RIYA).headers["set-cookie"]

    assert "HttpOnly" in cookie
    assert "SameSite=lax" in cookie


@pytest.mark.parametrize(
    "change", [{"email": "not an email"}, {"password": "short"}, {"name": "   "}]
)
def test_bad_sign_ups_are_refused(client, change):
    assert client.post("/api/auth/signup", json=RIYA | change).status_code == 422
