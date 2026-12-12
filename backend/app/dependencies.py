"""Things that FastAPI prepares and passes to our routes.

Annotated[type, Depends(function)] means: call this function, and pass me what it returns.
"""

from typing import Annotated

from fastapi import Cookie, Depends, Path
from sqlalchemy.orm import Session, sessionmaker

from app.database import WriteSession, read_session
from app.errors import AppError
from app.models import User
from app.services.accounts import find_user

# The name of the cookie that keeps someone logged in.
LOGIN_COOKIE = "login_token"


def write_session() -> sessionmaker[Session]:
    return WriteSession


Read = Annotated[Session, Depends(read_session)]
Write = Annotated[sessionmaker[Session], Depends(write_session)]


def visitor(session: Read, login_token: Annotated[str | None, Cookie()] = None) -> User | None:
    """The logged-in user, or None. FastAPI fills login_token from the cookie with that name."""
    if login_token is None:
        return None
    return find_user(session, login_token)


Visitor = Annotated[User | None, Depends(visitor)]


def logged_in_user(user: Visitor) -> User:
    """For routes that need an account. Everyone else gets an error instead."""
    if user is None:
        raise AppError(401, "login_required", "Please log in first.")
    return user


LoggedIn = Annotated[User, Depends(logged_in_user)]

# Ids in the URL. SQLite can't look up a number above this limit.
ListingId = Annotated[int, Path(ge=1, le=2**63 - 1)]
BookingId = Annotated[int, Path(ge=1, le=2**63 - 1)]
