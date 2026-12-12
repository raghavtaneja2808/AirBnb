"""Conversations between a guest and a host, and live delivery over the WebSocket."""

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.main import app
from app.models import Listing, ListingPhoto
from app.services.accounts import start_login
from app.services.contact_filter import PHONE_HIDDEN
from tests.conftest import make_home
from tests.test_trips import book


@pytest.fixture(autouse=True)
def photo(home, write_session):
    with write_session.begin() as session:
        session.add(ListingPhoto(listing_id=home.id, position=0, url="https://example.com/a.jpg"))


def start(client, home) -> int:
    return client.post("/api/conversations", json={"listing_id": home.id}).json()["id"]


def send(client, conversation_id: int, body: str):
    return client.post(f"/api/conversations/{conversation_id}/messages", json={"body": body})


def test_a_guest_and_the_host_can_talk(client, log_in, home):
    log_in(2)
    conversation_id = start(client, home)
    assert send(client, conversation_id, "  Is the pool heated?  ").status_code == 201

    log_in(1)  # the host
    [summary] = client.get("/api/conversations").json()
    assert summary["other_name"] == "User"
    assert summary["listing_title"] == "Sea view villa"
    assert summary["photo"] == "https://example.com/a.jpg"
    assert summary["i_am_host"] is True
    assert summary["last_message"]["body"] == "Is the pool heated?"  # spaces trimmed
    assert summary["unread_count"] == 1

    thread = client.get(f"/api/conversations/{conversation_id}/messages").json()
    assert [m["body"] for m in thread["messages"]] == ["Is the pool heated?"]
    assert client.get("/api/conversations").json()[0]["unread_count"] == 0  # now read

    send(client, conversation_id, "Yes, all year.")
    log_in(2)
    thread = client.get(f"/api/conversations/{conversation_id}/messages").json()
    assert [m["body"] for m in thread["messages"]] == ["Is the pool heated?", "Yes, all year."]


def test_asking_twice_gives_the_same_conversation(client, log_in, home):
    log_in(2)
    assert start(client, home) == start(client, home)


def test_the_host_only_sees_a_conversation_once_the_guest_writes(client, log_in, home):
    log_in(2)
    start(client, home)
    assert len(client.get("/api/conversations").json()) == 1  # the guest sees it
    log_in(1)
    assert client.get("/api/conversations").json() == []


def test_newest_activity_comes_first(client, log_in, home, write_session):
    other = make_home()
    other.title = "Hill cabin"
    with write_session.begin() as session:
        session.add(other)
        session.flush()
        session.add(ListingPhoto(listing_id=other.id, position=0, url="https://example.com/b.jpg"))
    log_in(2)
    first = start(client, home)
    second = client.post("/api/conversations", json={"listing_id": other.id}).json()["id"]
    send(client, second, "Hello cabin")
    send(client, first, "Hello villa")

    titles = [c["listing_title"] for c in client.get("/api/conversations").json()]
    assert titles == ["Sea view villa", "Hill cabin"]


def test_contact_details_are_hidden_until_a_booking(client, log_in, home):
    log_in(2)
    conversation_id = start(client, home)

    answer = send(client, conversation_id, "Call me on 98765 43210").json()
    assert answer["message"]["body"] == f"Call me on {PHONE_HIDDEN}"
    assert answer["contact_hidden"] is True
    thread = client.get(f"/api/conversations/{conversation_id}/messages").json()
    assert thread["has_booking"] is False
    assert "98765" not in str(thread)  # the original was never saved

    book(client, home, 5, 7)
    answer = send(client, conversation_id, "Call me on 98765 43210").json()
    assert answer["message"]["body"] == "Call me on 98765 43210"
    assert answer["contact_hidden"] is False


def test_the_host_is_filtered_too_and_a_cancelled_booking_does_not_count(client, log_in, home):
    log_in(2)
    conversation_id = start(client, home)
    trip_id = book(client, home, 5, 7).json()["id"]
    client.post(f"/api/bookings/{trip_id}/cancel")

    log_in(1)
    answer = send(client, conversation_id, "Mail me at host@example.com").json()
    assert answer["message"]["body"] == "Mail me at (email hidden)"


def test_messaging_your_own_home_is_refused(client, log_in, home):
    log_in(1)
    response = client.post("/api/conversations", json={"listing_id": home.id})
    assert response.status_code == 403


def test_a_hidden_home_can_only_be_messaged_after_booking_it(client, log_in, home, write_session):
    with write_session.begin() as session:
        session.get(Listing, home.id).is_listed = False
    log_in(2)
    assert client.post("/api/conversations", json={"listing_id": home.id}).status_code == 404
    assert client.post("/api/conversations", json={"listing_id": 999}).status_code == 404


def test_a_stranger_cannot_read_or_write(client, log_in, home):
    log_in(2)
    conversation_id = start(client, home)
    send(client, conversation_id, "Private question")

    log_in(3)
    assert client.get("/api/conversations").json() == []
    assert client.get(f"/api/conversations/{conversation_id}/messages").status_code == 404
    assert send(client, conversation_id, "Hi").status_code == 404


@pytest.mark.parametrize("body", ["", "   ", "x" * 1001])
def test_empty_or_long_messages_are_refused(client, log_in, home, body):
    log_in(2)
    assert send(client, start(client, home), body).status_code == 422


def test_messages_need_a_login(client, home):
    assert client.get("/api/conversations").status_code == 401
    assert client.post("/api/conversations", json={"listing_id": home.id}).status_code == 401
    assert client.get("/api/conversations/1/messages").status_code == 401
    assert send(client, 1, "Hi").status_code == 401


def test_the_socket_refuses_visitors_who_are_not_logged_in(client, home):
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/api/ws"):
            pass
    client.cookies.set("login_token", "made-up")
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/api/ws"):
            pass


def test_a_new_message_arrives_live_on_both_sockets(client, log_in, home, write_session):
    log_in(2)
    conversation_id = start(client, home)
    host = TestClient(app, cookies={"login_token": start_login(write_session, 1)})
    stranger = TestClient(app, cookies={"login_token": start_login(write_session, 3)})

    with (
        host.websocket_connect("/api/ws") as host_socket,
        client.websocket_connect("/api/ws") as guest_socket,
        stranger.websocket_connect("/api/ws") as stranger_socket,
    ):
        send(client, conversation_id, "Hello!")
        for socket in [host_socket, guest_socket]:
            update = socket.receive_json()
            assert update["type"] == "message"
            assert update["conversation_id"] == conversation_id
            assert update["sender_name"] == "User"
            assert update["message"]["body"] == "Hello!"
        # The stranger got nothing: the first thing on their socket is their own later message.
        stranger_conversation = start(stranger, home)
        send(stranger, stranger_conversation, "Mine")
        assert stranger_socket.receive_json()["message"]["body"] == "Mine"
