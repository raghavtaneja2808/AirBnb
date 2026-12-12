import pytest
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.clock import utc_now
from app.models import Listing
from app.seed.run import seed
from app.services.listings import list_listings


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
    assert len(ids) == len(set(ids)) == first.total == 42


def test_filters_by_city_and_category(seeded):
    result = list_listings(seeded, "Goa", "pools", page=1, page_size=20)

    assert result.total == 3
    assert {card.city for card in result.items} == {"Goa"}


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
