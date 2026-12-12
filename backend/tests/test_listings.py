import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event, select
from sqlalchemy.orm import Session

from app.clock import utc_now
from app.database import read_session
from app.main import app
from app.models import BookedNight, Booking, Listing
from app.seed.data import HOMES
from app.seed.run import seed
from app.services.listings import list_listings, to_card


@pytest.fixture
def seeded(write_session, engine):
    with write_session.begin() as session:
        seed(session)
    with Session(engine) as session:
        yield session


def test_pages_cover_every_home_once(seeded):
    first = list_listings(seeded, None, None, page=1, page_size=30)
    second = list_listings(seeded, None, None, page=2, page_size=30)

    ids = [card.id for card in first.items + second.items]
    assert first.pages == 2
    assert len(ids) == len(set(ids)) == first.total == len(HOMES)


def test_the_api_filters_by_city_and_category(seeded):
    app.dependency_overrides[read_session] = lambda: seeded
    try:
        response = TestClient(app).get("/api/listings?city=Goa&category=pools")
    finally:
        app.dependency_overrides.clear()

    body = response.json()
    ids = [card["id"] for card in body["items"]]
    assert response.status_code == 200
    assert body["total"] == 5
    assert {card["city"] for card in body["items"]} == {"Goa"}
    assert ids == sorted(ids, reverse=True)  # newest first


def test_the_api_refuses_a_silly_page_number():
    assert TestClient(app).get("/api/listings?page=99999999999999999999").status_code == 422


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


def test_sample_guests_are_never_in_two_homes_at_once(seeded):
    stays = seeded.execute(
        select(Booking.guest_id, BookedNight.night).join(
            Booking, Booking.id == BookedNight.booking_id
        )
    ).all()

    assert len(stays) == len(set(stays))


def test_deleted_homes_are_hidden(seeded):
    seeded.get(Listing, 1).deleted_at = utc_now()
    seeded.flush()

    assert 1 not in [c.id for c in list_listings(seeded, None, None, 1, 50).items]


def test_query_count_does_not_grow_with_the_number_of_cards(seeded, engine):
    queries = []

    @event.listens_for(engine, "before_cursor_execute")
    def remember(_connection, _cursor, statement, *_rest):
        if statement.startswith("SELECT"):
            queries.append(statement)

    list_listings(seeded, None, None, page=1, page_size=5)
    for_five = len(queries)
    queries.clear()
    list_listings(seeded, None, None, page=1, page_size=20)

    assert len(queries) == for_five == 3  # count, listings, photos
