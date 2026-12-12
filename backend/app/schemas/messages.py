"""What the messages API accepts and returns."""

from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints


class StartConversation(BaseModel):
    listing_id: int = Field(ge=1, le=2**63 - 1)


class MessageForm(BaseModel):
    # Spaces at the start and end are removed first, so "   " counts as empty.
    body: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1000)]


class MessageOut(BaseModel):
    id: int
    sender_id: int
    body: str
    created_at: datetime


class ConversationSummary(BaseModel):
    """One line in the inbox, and the top of an open conversation."""

    id: int
    listing_id: int
    listing_title: str
    photo: str
    other_name: str  # the other person's first name
    i_am_host: bool
    last_message: MessageOut | None
    unread_count: int


class Thread(BaseModel):
    conversation: ConversationSummary
    messages: list[MessageOut]  # oldest first
    # False until the guest has a booking of this home. Until then contact details are hidden.
    has_booking: bool


class SentMessage(BaseModel):
    message: MessageOut
    contact_hidden: bool  # true if a phone number or email was taken out
