from typing import Annotated

from fastapi import APIRouter, Cookie, Response

from app.config import settings
from app.dependencies import LOGIN_COOKIE, Read, Visitor, Write
from app.models import User
from app.schemas.accounts import Account, EmailCheck, EmailStatus, LogIn, SignUp
from app.services import accounts

router = APIRouter(prefix="/api/auth", tags=["accounts"])


@router.post("/check-email")
def check_email(session: Read, data: EmailCheck) -> EmailStatus:
    """The login form asks this first, to show either "log in" or "sign up"."""
    user = accounts.find_by_email(session, data.email)
    return EmailStatus(has_account=user is not None)


@router.post("/signup", response_model=Account)
def sign_up(write_session: Write, data: SignUp, response: Response) -> User:
    user = accounts.sign_up(write_session, data.name, data.email, data.password)
    set_login_cookie(response, accounts.start_login(write_session, user.id))
    return user


@router.post("/login", response_model=Account)
def log_in(session: Read, write_session: Write, data: LogIn, response: Response) -> User:
    user = accounts.check_login(session, data.email, data.password)
    set_login_cookie(response, accounts.start_login(write_session, user.id))
    return user


@router.post("/logout")
def log_out(
    write_session: Write,
    response: Response,
    login_token: Annotated[str | None, Cookie()] = None,
) -> None:
    if login_token:
        accounts.log_out(write_session, login_token)
    response.delete_cookie(LOGIN_COOKIE)


@router.get("/me", response_model=Account | None)
def get_me(user: Visitor) -> User | None:
    """The logged-in user, or null."""
    return user


def set_login_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        LOGIN_COOKIE,
        token,
        max_age=int(accounts.LOGIN_LASTS.total_seconds()),
        httponly=True,  # JavaScript can't read it, so a bad script can't steal it
        samesite="lax",  # other websites can't send requests as this user
        secure=settings.secure_cookies,  # only sent over HTTPS
    )
