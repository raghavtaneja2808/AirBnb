"""Hiding phone numbers and emails in messages sent before a booking."""

import pytest

from app.services.contact_filter import EMAIL_HIDDEN, PHONE_HIDDEN, hide_contact_details


@pytest.mark.parametrize(
    "phone",
    [
        "9876543210",
        "98765 43210",
        "+91-98765-43210",
        "+91 98765 43210",
        "(987) 654-3210",
        "9 8 7 6 5 4 3 2 1 0",
        "nine eight seven six five four three two one zero",
        "Nine Eight Seven Six Five Four Three Two One Zero",
        "98765.43210",
    ],
)
def test_phone_numbers_are_hidden(phone):
    text, was_hidden = hide_contact_details(f"call me on {phone} please")

    assert text == f"call me on {PHONE_HIDDEN} please"
    assert was_hidden is True


def test_digits_and_words_mixed_are_hidden():
    text, _ = hide_contact_details("call me on 98765 four three two one zero")

    assert text == f"call me on {PHONE_HIDDEN}"


@pytest.mark.parametrize(
    "email",
    [
        "riya@example.com",
        "riya.sharma+stays@mail.example.co.in",
        "riya (at) example (dot) com",
        "riya [at] example [dot] com",
        "riya at example dot com",
        "riya(at)example.com",
    ],
)
def test_emails_are_hidden(email):
    text, was_hidden = hide_contact_details(f"write to {email} today")

    assert text == f"write to {EMAIL_HIDDEN} today"
    assert was_hidden is True


def test_an_email_with_digits_is_hidden_as_an_email():
    text, _ = hide_contact_details("riya9876543210@example.com")

    assert text == EMAIL_HIDDEN


def test_both_kinds_in_one_message():
    text, _ = hide_contact_details("Mail riya@example.com or call 9876543210.")

    assert text == f"Mail {EMAIL_HIDDEN} or call {PHONE_HIDDEN}."


@pytest.mark.parametrize(
    "safe",
    [
        "The total was ₹34,758 for three nights.",
        "We'd like 20-23 December 2026.",
        "2026-12-20 to 2026-12-23",
        "Is check-in after 2:00 pm?",
        "We are 4 guests, 2 bedrooms would be great.",
        "It's flat 1203 on the 5th floor.",
        "We arrive at 10 30",
        "We arrive at 2.30 tomorrow",
        "Someone will meet you at the gate.",
        "One more question: is there wifi?",
        "Hello! See you soon.",
    ],
)
def test_ordinary_messages_are_not_changed(safe):
    assert hide_contact_details(safe) == (safe, False)
