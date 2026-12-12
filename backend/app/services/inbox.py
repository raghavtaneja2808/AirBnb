"""The inbox: a user's conversations, each with its last message and unread count."""

from sqlalchemy import case, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.clock import as_utc
from app.models import Conversation, Listing, Message
from app.schemas.messages import ConversationSummary, MessageOut

# Load the home, its photos and both people together with a conversation, in a fixed number of
# queries, however many conversations there are.
WITH_DETAILS = [
    joinedload(Conversation.listing).selectinload(Listing.photos),
    joinedload(Conversation.guest),
    joinedload(Conversation.host),
]


def list_conversations(session: Session, user_id: int) -> list[ConversationSummary]:
    """My conversations as a guest and as a host, with the newest activity first."""
    query = (
        select(Conversation)
        .where(or_(Conversation.guest_id == user_id, Conversation.host_id == user_id))
        .options(*WITH_DETAILS)
    )
    conversations = session.scalars(query).unique().all()
    ids = [conversation.id for conversation in conversations]
    last = last_messages(session, ids)
    unread = unread_counts(session, user_id, ids)

    summaries = []
    for conversation in conversations:
        last_message = last.get(conversation.id)
        # A host only sees a conversation once the guest has written something.
        if last_message is None and user_id == conversation.host_id:
            continue
        summary = to_summary(conversation, user_id, last_message, unread.get(conversation.id, 0))
        summaries.append(summary)

    def newest_activity(summary: ConversationSummary) -> int:
        return summary.last_message.id if summary.last_message else 0

    # Conversations without messages yet have 0, so they go last.
    return sorted(summaries, key=newest_activity, reverse=True)


def last_messages(session: Session, conversation_ids: list[int]) -> dict[int, Message]:
    """The newest message of each conversation, in one query. Bigger ids are newer."""
    newest_ids = (
        select(func.max(Message.id))
        .where(Message.conversation_id.in_(conversation_ids))
        .group_by(Message.conversation_id)
    )
    messages = session.scalars(select(Message).where(Message.id.in_(newest_ids)))
    return {message.conversation_id: message for message in messages}


def unread_counts(session: Session, user_id: int, conversation_ids: list[int]) -> dict[int, int]:
    """How many messages from the other person came after the last one I saw, per conversation."""
    my_last_read = case(
        (Conversation.guest_id == user_id, Conversation.guest_last_read_id),
        else_=Conversation.host_last_read_id,
    )
    query = (
        select(Message.conversation_id, func.count())
        .join(Conversation, Conversation.id == Message.conversation_id)
        .where(
            Message.conversation_id.in_(conversation_ids),
            Message.sender_id != user_id,
            Message.id > my_last_read,
        )
        .group_by(Message.conversation_id)
    )
    return {conversation_id: count for conversation_id, count in session.execute(query)}


def to_summary(
    conversation: Conversation, user_id: int, last_message: Message | None, unread_count: int
) -> ConversationSummary:
    i_am_host = user_id == conversation.host_id
    other_person = conversation.guest if i_am_host else conversation.host
    listing = conversation.listing
    return ConversationSummary(
        id=conversation.id,
        listing_id=listing.id,
        listing_title=listing.title,
        photo=listing.photos[0].url,
        other_name=other_person.name.split()[0],  # only first names are shown to others
        i_am_host=i_am_host,
        last_message=to_message_out(last_message) if last_message else None,
        unread_count=unread_count,
    )


def to_message_out(message: Message) -> MessageOut:
    return MessageOut(
        id=message.id,
        sender_id=message.sender_id,
        body=message.body,
        created_at=as_utc(message.created_at),
    )
