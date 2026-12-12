"""The rules for conversations between a guest and the host of a home."""

from sqlalchemy import select
from sqlalchemy.orm import Session, sessionmaker

from app.errors import AppError
from app.models import Booking, Conversation, Listing, Message
from app.schemas.messages import Thread
from app.services.contact_filter import hide_contact_details
from app.services.inbox import WITH_DETAILS, to_message_out, to_summary


def has_booking(session: Session, guest_id: int, listing_id: int) -> bool:
    """Does this guest have a booking of this home that isn't cancelled?"""
    query = select(Booking.id).where(
        Booking.guest_id == guest_id,
        Booking.listing_id == listing_id,
        Booking.cancelled_at.is_(None),
    )
    return session.scalar(query.limit(1)) is not None


def start_conversation(write_session: sessionmaker[Session], guest_id: int, listing_id: int) -> int:
    """Open the guest's conversation with the host of this home, or return the one that exists."""
    with write_session.begin() as session:
        listing = session.get(Listing, listing_id)
        if listing is None:
            raise AppError(404, "listing_not_found", "This home is no longer available.")
        if listing.host_id == guest_id:
            raise AppError(403, "own_listing", "You can't message yourself about your own home.")
        # A hidden or removed home can still be messaged by a guest who booked it.
        is_public = listing.is_listed and listing.deleted_at is None
        if not is_public and not has_booking(session, guest_id, listing_id):
            raise AppError(404, "listing_not_found", "This home is no longer available.")

        query = select(Conversation).where(
            Conversation.listing_id == listing_id, Conversation.guest_id == guest_id
        )
        conversation = session.scalar(query)
        if conversation is None:
            conversation = Conversation(
                listing_id=listing_id, guest_id=guest_id, host_id=listing.host_id
            )
            session.add(conversation)
            session.flush()  # sends the INSERT now, so that conversation.id exists
        return conversation.id


def find_conversation(session: Session, user_id: int, conversation_id: int, *options):
    """Load a conversation of this user. Anyone else gets 404, so ids can't be guessed."""
    conversation = session.get(Conversation, conversation_id, options=options)
    if conversation is None or user_id not in (conversation.guest_id, conversation.host_id):
        raise AppError(404, "conversation_not_found", "We couldn't find that conversation.")
    return conversation


def mark_read(conversation: Conversation, user_id: int, message_id: int) -> None:
    if user_id == conversation.guest_id:
        conversation.guest_last_read_id = max(conversation.guest_last_read_id, message_id)
    else:
        conversation.host_last_read_id = max(conversation.host_last_read_id, message_id)


def read_thread(write_session: sessionmaker[Session], user_id: int, conversation_id: int) -> Thread:
    """Every message, oldest first. Opening a conversation also marks it as read."""
    with write_session.begin() as session:
        conversation = find_conversation(session, user_id, conversation_id, *WITH_DETAILS)
        query = select(Message).where(Message.conversation_id == conversation_id)
        messages = session.scalars(query.order_by(Message.id)).all()
        last_message = messages[-1] if messages else None
        if last_message:
            mark_read(conversation, user_id, last_message.id)

        return Thread(
            conversation=to_summary(conversation, user_id, last_message, unread_count=0),
            messages=[to_message_out(message) for message in messages],
            has_booking=has_booking(session, conversation.guest_id, conversation.listing_id),
        )


def send_message(
    write_session: sessionmaker[Session], user_id: int, conversation_id: int, body: str
) -> tuple[Conversation, Message, bool]:
    """Save a message. Returns the conversation, the message, and whether anything was hidden."""
    with write_session.begin() as session:
        conversation = find_conversation(session, user_id, conversation_id)

        # Before a booking, phone numbers and emails are replaced. The original is never saved.
        contact_hidden = False
        if not has_booking(session, conversation.guest_id, conversation.listing_id):
            body, contact_hidden = hide_contact_details(body)

        message = Message(conversation_id=conversation.id, sender_id=user_id, body=body)
        session.add(message)
        session.flush()  # gives the message its id
        mark_read(conversation, user_id, message.id)  # I have seen my own message
        return conversation, message, contact_hidden
