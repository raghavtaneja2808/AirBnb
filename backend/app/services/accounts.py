"""Signing up, logging in and logging out."""

import hashlib
import secrets
from datetime import timedelta
from threading import Lock

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from app.clock import as_utc, utc_now
from app.errors import AppError
from app.models import LoginSession, User

LOGIN_LASTS = timedelta(days=30)

# Argon2 is slow and uses a lot of memory on purpose, so guessing passwords is expensive.
# The lock lets us hash one password at a time, so many logins can't fill our small server's memory.
hasher = PasswordHasher()
one_at_a_time = Lock()


def hash_password(password: str) -> str:
    """Turn a password into text that can be checked, but not turned back into the password."""
    with one_at_a_time:
        return hasher.hash(password)


def is_right_password(password_hash: str, password: str) -> bool:
    with one_at_a_time:
        try:
            return hasher.verify(password_hash, password)
        except VerifyMismatchError:
            return False


def hash_token(token: str) -> str:
    """Tokens are long and random, so nobody can guess them and a fast hash is enough."""
    return hashlib.sha256(token.encode()).hexdigest()


def find_by_email(session: Session, email: str) -> User | None:
    return session.scalar(select(User).where(User.email == email))


def sign_up(write_session: sessionmaker[Session], name: str, email: str, password: str) -> User:
    user = User(name=name, email=email, password_hash=hash_password(password))
    try:
        with write_session.begin() as session:
            session.add(user)
    except IntegrityError as error:
        # The email column is unique, so the database refuses a second account.
        raise AppError(409, "email_taken", "This email already has an account.") from error
    return user


def check_login(session: Session, email: str, password: str) -> User:
    user = find_by_email(session, email)
    if user is None or not is_right_password(user.password_hash, password):
        raise AppError(401, "wrong_login", "Wrong email or password. Please try again.")
    return user


def start_login(write_session: sessionmaker[Session], user_id: int) -> str:
    """Remember this browser. Returns the token for its cookie.

    We save only a hash of the token, so a leaked database can't be used to log in.
    """
    token = secrets.token_urlsafe(32)
    with write_session.begin() as session:
        # A good moment to clear out old logins.
        session.execute(delete(LoginSession).where(LoginSession.expires_at < utc_now()))
        session.add(
            LoginSession(
                token_hash=hash_token(token),
                user_id=user_id,
                expires_at=utc_now() + LOGIN_LASTS,
            )
        )
    return token


def find_user(session: Session, token: str) -> User | None:
    """Who does this token belong to? None if it is unknown or too old."""
    login = session.get(LoginSession, hash_token(token))
    if login is None or as_utc(login.expires_at) < utc_now():
        return None
    return session.get(User, login.user_id)


def log_out(write_session: sessionmaker[Session], token: str) -> None:
    with write_session.begin() as session:
        session.execute(delete(LoginSession).where(LoginSession.token_hash == hash_token(token)))
