from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event, select
from sqlalchemy.orm import Session

from app.clock import today, utc_now
from app.database import read_session
from app.main import app
from app.models import BookedNight, Booking, Listing
from app.schemas.listings import ListingSearch
from app.seed.data import HOMES
from app.seed.run import seed
from app.services.bookings import create_booking
from app.services.listings import list_listings, to_card
from tests.test_bookings import stay


@pytest.fixture
def seeded(write_session, engine):
    with write_session.begin() as session:
        seed(session)
    with Session(engine) as session:
        yield session


def test_pages_cover_every_home_once(seeded):
    first = list_listings(seeded, ListingSearch(page=1, page_size=30))
    second = list_listings(seeded, ListingSearch(page=2, page_size=30))

    ids = [card.id for card in first.items + second.items]
    assert first.pages == 2
    assert len(ids) == len(set(ids)) == first.total == len(HOMES)


def test_the_api_filters_by_city_and_category(seeded):
    app.dependency_overrides[read_session] = lambda: seeded
    try:
        response = TestClient(app).get("/api/listings?location=goa&category=pools")
    finally:
        app.dependency_overrides.clear()

    body = response.json()
    ids = [card["id"] for card in body["items"]]
    assert response.status_code == 200
    assert body["total"] == 5
    assert {card["city"] for card in body["items"]} == {"Goa"}
    created = [seeded.get(Listing, id).created_at for id in ids]
    assert created == sorted(created, reverse=True)  # newest first


def test_the_api_refuses_a_silly_page_number():
    assert TestClient(app).get("/api/listings?page=99999999999999999999").status_code == 422


@pytest.mark.parametrize(
    ("start", "end", "found"),
    [(10, 13, 0), (12, 14, 0), (8, 11, 0), (13, 15, 1), (8, 10, 1)],
)
def test_search_hides_homes_booked_on_those_dates(write_session, home, start, end, found):
    """The home is booked for nights 10, 11 and 12, so guests can leave on 10 or arrive on 13."""
    create_booking(write_session, 2, stay(home, 10, 13))
    search = ListingSearch(
        check_in=today() + timedelta(days=start), check_out=today() + timedelta(days=end)
    )

    with write_session() as session:
        assert list_listings(session, search).total == found


def test_search_needs_enough_beds_and_shows_the_stay_price(write_session, home):
    dates = {"check_in": today(), "check_out": today() + timedelta(days=2)}

    with write_session() as session:
        assert list_listings(session, ListingSearch(guests=5)).total == 0
        card = list_listings(session, ListingSearch(guests=4, **dates)).items[0]
    assert card.stay_price == 1_240_000  # 2 x 5,000 + 1,000 cleaning + 1,400 service


@pytest.mark.parametrize(
    "query", ["check_in=2027-01-01", "check_in=2027-01-02&check_out=2027-01-01"]
)
def test_the_api_refuses_dates_that_make_no_sense(query):
    assert TestClient(app).get(f"/api/listings?{query}").status_code == 422


@pytest.mark.parametrize(
    ("rating_sum", "rating_count", "expected"),
    [(24, 5, True), (23, 5, False), (20, 4, False), (0, 0, False)],
)
def test_guest_favourite_needs_a_high_rating_and_five_reviews(rating_sum, rating_count, expected):
    listing = Listing(
        id=1,
        title="Home",
        property_type="Villa",
        city="Goa",
        state="Goa",
        nightly_price=100,
        rating_sum=rating_sum,
        rating_count=rating_count,
        photos=[],
    )

    assert to_card(listing).is_guest_favourite is expected


def test_cards_suggest_the_next_free_weekend(write_session, home, monkeypatch):
    wednesday = today() + timedelta(days=(2 - today().weekday()) % 7)
    monkeypatch.setattr("app.services.listings.today", lambda: wednesday)
    saturday = (wednesday - today()).days + 3

    def suggestion():
        with write_session() as session:
            card = list_listings(session, ListingSearch()).items[0]
        return card.check_in, card.check_out, card.stay_price

    friday = wednesday + timedelta(days=2)
    assert suggestion() == (friday, friday + timedelta(days=2), 1_240_000)

    # Someone books that Saturday night, so the card moves on to the weekend after.
    create_booking(write_session, 2, stay(home, saturday, saturday + 1))
    friday += timedelta(weeks=1)
    assert suggestion() == (friday, friday + timedelta(days=2), 1_240_000)


def test_ids_in_urls_are_long_and_exact_in_javascript(home):
    assert 10**15 <= home.id < 2**53


def test_sample_guests_are_never_in_two_homes_at_once(seeded):
    stays = seeded.execute(
        select(Booking.guest_id, BookedNight.night).join(
            Booking, Booking.id == BookedNight.booking_id
        )
    ).all()

    assert len(stays) == len(set(stays))


def test_deleted_homes_are_hidden(seeded):
    deleted = list_listings(seeded, ListingSearch()).items[0].id
    seeded.get(Listing, deleted).deleted_at = utc_now()
    seeded.flush()

    assert deleted not in [c.id for c in list_listings(seeded, ListingSearch(page_size=50)).items]


def test_query_count_does_not_grow_with_the_number_of_cards(seeded, engine):
    queries = []

    @event.listens_for(engine, "before_cursor_execute")
    def remember(_connection, _cursor, statement, *_rest):
        if statement.startswith("SELECT"):
            queries.append(statement)

    list_listings(seeded, ListingSearch(page_size=5))
    for_five = len(queries)
    queries.clear()
    list_listings(seeded, ListingSearch(page_size=20))

    assert len(queries) == for_five == 4  # count, listings, photos, booked nights
