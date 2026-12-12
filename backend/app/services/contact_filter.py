"""Hides phone numbers and email addresses in a message, as Airbnb does before a booking.

This is a best effort, not a guarantee. Someone determined can always trick it, for example by
writing "nine-eight-seven..." across several messages, or "riya at gmail" without the ".com".
Its job is to stop the easy cases, so that guests and hosts keep talking on our site until a
booking is confirmed.
"""

import re

PHONE_HIDDEN = "(phone number hidden)"
EMAIL_HIDDEN = "(email hidden)"

# Ten digits is the shortest phone number we hide: an Indian mobile number has ten.
# Prices, dates and times have fewer digits in a row, so they are left alone.
MIN_PHONE_DIGITS = 10

DIGIT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]

# One piece of a phone number: some digits, or a digit written as a word ("four").
# \b means "word boundary", so the "one" inside "someone" doesn't count.
PIECE = r"(?:\d+|\b(?:" + "|".join(DIGIT_WORDS) + r")\b)"

# What people put between the pieces: spaces, dashes, dots, brackets and plus signs.
# A comma is not on the list, so "₹34,758" stays two separate numbers.
GAP = r"[\s().+\-]*"

# Pieces in a row, with only gaps between them. It may start with "+" (+91) or "(" ((987)).
NUMBER_RUN = re.compile(rf"\+?\(?{PIECE}(?:{GAP}{PIECE})*", re.IGNORECASE)

# "@", or "at" written as a word, maybe in brackets: "(at)", "[at]".
AT = r"(?:@|[(\[]\s*at\s*[)\]]|\bat\b)"
# ".", or "dot" written as a word, maybe in brackets.
DOT = r"(?:\.|[(\[]\s*dot\s*[)\]]|\bdot\b)"
# name, at, domain, then one or more "dot something". The ending must be letters (com, in), so
# "arrive at 2.30" is not an email.
EMAIL = re.compile(
    rf"[\w.+-]+\s*{AT}\s*[\w-]+(?:\s*{DOT}\s*[\w-]+)*\s*{DOT}\s*[a-z]{{2,}}\b",
    re.IGNORECASE,
)


def count_digits(text: str) -> int:
    """'98765 four three' has 7 digits: 5 written as numbers and 2 as words."""
    total = 0
    for piece in re.findall(PIECE, text, re.IGNORECASE):
        if piece.isdigit():
            total += len(piece)
        else:
            total += 1  # a word such as "four" is one digit
    return total


def hide_phone(match: re.Match[str]) -> str:
    """Replace a run of numbers only if it is long enough to be a phone number."""
    run = match.group(0)
    if count_digits(run) >= MIN_PHONE_DIGITS:
        return PHONE_HIDDEN
    return run


def hide_contact_details(text: str) -> tuple[str, bool]:
    """Returns the text with emails and phone numbers replaced, and whether anything changed."""
    # 1. Emails first: an email such as riya9876543210@gmail.com also contains digits.
    hidden = EMAIL.sub(EMAIL_HIDDEN, text)
    # 2. Then every run of numbers that is long enough to be a phone number.
    hidden = NUMBER_RUN.sub(hide_phone, hidden)
    return hidden, hidden != text
