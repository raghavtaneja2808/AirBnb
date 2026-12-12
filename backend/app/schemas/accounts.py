"""What the accounts API accepts and returns."""

from typing import Annotated

from pydantic import BaseModel, StringConstraints

# Emails are saved in lowercase, so Riya@example.com and riya@example.com are the same account.
Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        to_lower=True,
        max_length=254,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",  # something@something.something
    ),
]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=60)]
NewPassword = Annotated[str, StringConstraints(min_length=8, max_length=128)]


class EmailCheck(BaseModel):
    email: Email


class EmailStatus(BaseModel):
    has_account: bool


class SignUp(BaseModel):
    name: Name
    email: Email
    password: NewPassword


class LogIn(BaseModel):
    email: Email
    password: Annotated[str, StringConstraints(max_length=128)]


class Account(BaseModel):
    """The logged-in user. It leaves out password_hash, so that never reaches the browser."""

    id: int
    name: str
    email: str
    is_host: bool
