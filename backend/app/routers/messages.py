"""Messages between guests and hosts: REST for reading and sending, a WebSocket for live updates."""

from typing import Annotated

from fastapi import APIRouter, Cookie, Path, WebSocket, WebSocketDisconnect
from fastapi.concurrency import run_in_threadpool

from app.chat_hub import hub
from app.dependencies import LoggedIn, Read, Write
from app.schemas.messages import (
    ConversationSummary,
    MessageForm,
    SentMessage,
    StartConversation,
    Thread,
)
from app.services import inbox, messages
from app.services.accounts import find_user

router = APIRouter(tags=["messages"])

ConversationId = Annotated[int, Path(ge=1, le=2**63 - 1)]


@router.post("/api/conversations")
def start_conversation(write_session: Write, user: LoggedIn, data: StartConversation) -> dict:
    """The logged-in user is always the guest. Asking twice gives the same conversation."""
    conversation_id = messages.start_conversation(write_session, user.id, data.listing_id)
    return {"id": conversation_id}


@router.get("/api/conversations")
def get_conversations(session: Read, user: LoggedIn) -> list[ConversationSummary]:
    return inbox.list_conversations(session, user.id)


@router.get("/api/conversations/{conversation_id}/messages")
def get_messages(write_session: Write, user: LoggedIn, conversation_id: ConversationId) -> Thread:
    """A write, because opening a conversation marks its messages as read."""
    return messages.read_thread(write_session, user.id, conversation_id)


@router.post("/api/conversations/{conversation_id}/messages", status_code=201)
async def send_message(
    write_session: Write, user: LoggedIn, conversation_id: ConversationId, form: MessageForm
) -> SentMessage:
    # The database code is not async, so it runs in a worker thread and doesn't block the server.
    conversation, message, contact_hidden = await run_in_threadpool(
        messages.send_message, write_session, user.id, conversation_id, form.body
    )
    sent = inbox.to_message_out(message)

    # Push it to every open tab of both people, including the sender's other tabs.
    live_update = {
        "type": "message",
        "conversation_id": conversation.id,
        "sender_name": user.name.split()[0],
        "message": sent.model_dump(mode="json"),
    }
    await hub.send([conversation.guest_id, conversation.host_id], live_update)
    return SentMessage(message=sent, contact_hidden=contact_hidden)


@router.websocket("/api/ws")
async def live_updates(
    websocket: WebSocket, session: Read, login_token: Annotated[str | None, Cookie()] = None
) -> None:
    """One socket per open tab. The server pushes new messages down it as they are sent."""
    # The browser sends the login cookie with the handshake, just like with a normal request.
    user = None
    if login_token:
        user = await run_in_threadpool(find_user, session, login_token)
    # A socket stays open for hours, so give the database connection back now.
    session.close()
    if user is None:
        await websocket.close(code=1008)  # 1008 means "policy violation": not logged in
        return

    await websocket.accept()
    hub.add(user.id, websocket)
    try:
        while True:
            # Nothing is expected from the browser yet. This waits until the tab goes away.
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        hub.remove(user.id, websocket)
