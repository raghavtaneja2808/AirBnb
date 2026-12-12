"""The booking endpoints: everything a guest does after pressing Reserve."""

import pytest

from app.models import Listing, ListingPhoto
from tests.test_bookings import stay


@pytest.fixture(autouse=True)
def photo(home, write_session):
    with write_session.begin() as session:
        session.add(ListingPhoto(listing_id=home.id, position=0, url="https://example.com/a.jpg"))


def book(client, home, start: int, end: int, **changes):
    return client.post(
        "/api/bookings", json=stay(home, start, end).model_dump(mode="json") | changes
    )


def test_booking_a_home_makes_a_trip_and_blocks_the_nights(client, log_in, home):
    log_in(2)

    response = book(client, home, 5, 7)

    assert response.status_code == 201
    trip = client.get(f"/api/bookings/{response.json()['id']}").json()
    assert trip["listing_title"] == "Sea view villa"
    assert trip["host_name"] == "User"
    assert (trip["nights"], trip["total_price"]) == (2, 1_240_000)
    assert (trip["lat"], trip["lng"]) == (15.54321, 73.81234)  # the exact place
    assert client.get("/api/bookings").json() == [trip]
    assert len(client.get(f"/api/listings/{home.id}/booked-nights").json()) == 2


def test_cancelling_a_trip_frees_the_nights(client, log_in, home):
    log_in(2)
    trip_id = book(client, home, 5, 7).json()["id"]

    assert client.post(f"/api/bookings/{trip_id}/cancel").status_code == 200

    assert client.get(f"/api/bookings/{trip_id}").json()["is_cancelled"] is True
    assert client.get(f"/api/listings/{home.id}/booked-nights").json() == []


def test_nobody_else_can_see_or_cancel_my_trip(client, log_in, home):
    log_in(2)
    trip_id = book(client, home, 5, 7).json()["id"]
    log_in(3)

    assert client.get("/api/bookings").json() == []
    assert client.get(f"/api/bookings/{trip_id}").status_code == 404
    assert client.post(f"/api/bookings/{trip_id}/cancel").status_code == 404


def test_the_guest_cannot_pretend_to_be_someone_else(client, log_in, home):
    log_in(2)
    trip_id = book(client, home, 5, 7, guest_id=3).json()["id"]

    assert client.get(f"/api/bookings/{trip_id}").status_code == 200  # it belongs to user 2


def test_a_trip_stays_after_the_host_hides_the_home(client, log_in, home, write_session):
    log_in(2)
    trip_id = book(client, home, 5, 7).json()["id"]
    with write_session.begin() as session:
        session.get(Listing, home.id).is_listed = False

    assert client.get(f"/api/bookings/{trip_id}").json()["is_listed"] is False


def test_trips_need_a_login(client, home):
    assert book(client, home, 5, 7).status_code == 401
    assert client.get("/api/bookings").status_code == 401
    assert client.get("/api/bookings/1").status_code == 401
    assert client.post("/api/bookings/1/cancel").status_code == 401


def test_bad_requests_are_refused(client, log_in, home):
    log_in(2)

    assert book(client, home, 5, 7, guest_count=0).status_code == 422
    assert book(client, home, 5, 7, request_key="").status_code == 422
    assert book(client, home, 5, 7, expected_total=1).json()["error"]["code"] == "price_changed"
