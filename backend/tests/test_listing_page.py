"""The endpoints behind the page of one home."""

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event

from app.clock import today, utc_now
from app.database import read_session
from app.main import app
from app.models import Listing, Review
from app.services.bookings import cancel_booking, create_booking
from tests.conftest import make_home
from tests.test_bookings import stay


@pytest.fixture
def api(write_session):
    """A pretend browser that talks to the real API, using the test database."""

    def session():
        with write_session() as session:
            yield session

    app.dependency_overrides[read_session] = session
    yield TestClient(app)
    app.dependency_overrides.clear()


def dates(start: int, end: int) -> dict[str, str]:
    """Dates counted from today, as they appear in a URL."""
    return {
        "check_in": str(today() + timedelta(days=start)),
        "check_out": str(today() + timedelta(days=end)),
    }


def add_review(write_session, home, guest_id: int, start: int, rating: int) -> None:
    booking = create_booking(write_session, guest_id, stay(home, start, start + 1))
    with write_session.begin() as session:
        session.add(
            Review(booking_id=booking.id, listing_id=home.id, rating=rating, body=f"{rating} stars")
        )
        listing = session.get(Listing, home.id)
        listing.rating_sum += rating
        listing.rating_count += 1


def test_a_home_shows_its_host_and_review_counts(api, write_session, home):
    for guest_id, rating in [(2, 5), (3, 5), (4, 3)]:
        add_review(write_session, home, guest_id, start=guest_id, rating=rating)

    body = api.get(f"/api/listings/{home.id}").json()

    assert body["title"] == "Sea view villa"
    assert body["star_counts"] == [0, 0, 1, 0, 2]
    assert body["rating"] == body["host"]["rating"] == 4.33
    assert body["host"]["name"] == "User"  # the first name only
    assert body["host"]["is_superhost"] is False


def test_deleted_homes_do_not_count_towards_the_host(api, write_session, home):
    with write_session.begin() as session:
        deleted_home = make_home()
        deleted_home.rating_sum = 50
        deleted_home.rating_count = 10
        deleted_home.deleted_at = utc_now()
        session.add(deleted_home)

    host = api.get(f"/api/listings/{home.id}").json()["host"]

    assert (host["rating_count"], host["is_superhost"]) == (0, False)


def test_private_details_never_leave_the_api(api, write_session, home):
    add_review(write_session, home, 2, start=1, rating=5)

    response = api.get(f"/api/listings/{home.id}")
    reviews = api.get(f"/api/listings/{home.id}/reviews").json()

    assert "@example.com" not in response.text
    assert "password" not in response.text
    # The real position is 15.54321, 73.81234. Rounding hides which building it is.
    assert (response.json()["lat"], response.json()["lng"]) == (15.54, 73.81)
    assert reviews["items"][0]["guest_name"] == "User"  # the first name only


def test_reviews_come_in_pages_newest_first(api, write_session, home):
    for guest_id in (2, 3, 4):
        add_review(write_session, home, guest_id, start=guest_id, rating=guest_id)

    first = api.get(f"/api/listings/{home.id}/reviews?page_size=2").json()
    second = api.get(f"/api/listings/{home.id}/reviews?page_size=2&page=2").json()

    assert [review["rating"] for review in first["items"] + second["items"]] == [4, 3, 2]
    assert (first["total"], first["pages"]) == (3, 2)


def test_booked_nights_leave_out_the_checkout_day_and_cancelled_stays(api, write_session, home):
    create_booking(write_session, 2, stay(home, 5, 7))
    cancelled = create_booking(write_session, 3, stay(home, 10, 12))
    cancel_booking(write_session, 3, cancelled.id)

    nights = api.get(f"/api/listings/{home.id}/booked-nights").json()

    assert nights == [str(today() + timedelta(days=5)), str(today() + timedelta(days=6))]


def test_booked_nights_leave_out_past_nights(api, write_session, home, monkeypatch):
    create_booking(write_session, 2, stay(home, 5, 8))
    later = today() + timedelta(days=6)
    monkeypatch.setattr("app.services.listings.today", lambda: later)

    nights = api.get(f"/api/listings/{home.id}/booked-nights").json()

    assert nights == [str(later), str(later + timedelta(days=1))]


def test_a_quote_adds_up_and_matches_what_checkout_charges(api, write_session, home):
    quote = api.get(f"/api/listings/{home.id}/quote", params=dates(5, 8)).json()
    booking = create_booking(write_session, 2, stay(home, 5, 8))

    assert quote["nights"] == 3
    assert quote["total_price"] == booking.total_price
    assert quote["total_price"] == (
        quote["nightly_price"] * 3 + quote["cleaning_fee"] + quote["service_fee"]
    )


@pytest.mark.parametrize(
    ("start", "end", "status", "code"),
    [
        (6, 9, 409, "dates_unavailable"),
        (-1, 2, 422, "invalid_dates"),
        (3, 3, 422, "invalid_dates"),
        (20, 51, 422, "invalid_dates"),
        (7, 9, 200, None),  # arriving the day another guest leaves
    ],
)
def test_a_quote_refuses_stays_that_cannot_be_booked(
    api, write_session, home, start, end, status, code
):
    create_booking(write_session, 2, stay(home, 5, 7))

    response = api.get(f"/api/listings/{home.id}/quote", params=dates(start, end))

    assert response.status_code == status
    assert response.json().get("error", {}).get("code") == code


@pytest.mark.parametrize("path", ["", "/reviews", "/booked-nights", "/quote"])
def test_missing_and_deleted_homes_answer_404(api, write_session, home, path):
    assert api.get(f"/api/listings/999{path}", params=dates(1, 2)).status_code == 404

    with write_session.begin() as session:
        session.get(Listing, home.id).deleted_at = utc_now()
    assert api.get(f"/api/listings/{home.id}{path}", params=dates(1, 2)).status_code == 404


@pytest.mark.parametrize("path", ["", "/reviews", "/booked-nights", "/quote"])
def test_an_id_too_large_for_the_database_is_refused(api, home, path):
    response = api.get(f"/api/listings/{2**63}{path}", params=dates(1, 2))
    assert response.status_code == 422


def test_reviews_load_in_two_queries_however_many_there_are(api, engine, write_session, home):
    for guest_id in (2, 3, 4, 5):
        add_review(write_session, home, guest_id, start=guest_id, rating=5)
    queries = []

    @event.listens_for(engine, "before_cursor_execute")
    def remember(_connection, _cursor, statement, *_rest):
        if statement.startswith("SELECT"):
            queries.append(statement)

    api.get(f"/api/listings/{home.id}/reviews")

    assert len(queries) == 2  # the home, then the reviews with their guests
