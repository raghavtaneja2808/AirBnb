"""The filters of the Filters pop-up: price, type of place, property type and amenities."""

import pytest

from app.models import Amenity, ListingAmenity
from tests.conftest import make_home


@pytest.fixture
def homes(write_session, home):
    """Three homes, so each filter has something to keep and something to leave out.

    Villa: whole home, 5,000 a night, wifi and pool (this is `home`)
    Cabin: private room, 2,000 a night, wifi
    Flat: whole home, 8,000 a night, no amenities
    """
    with write_session.begin() as session:
        wifi = Amenity(slug="wifi", label="Wifi")
        pool = Amenity(slug="pool", label="Pool")
        cabin = make_home()
        cabin.title, cabin.property_type, cabin.room_type = "Cabin", "Cabin", "private_room"
        cabin.nightly_price = 200_000
        cabin.amenities = [wifi]

        flat = make_home()
        flat.title, flat.property_type, flat.nightly_price = "Flat", "Flat", 800_000
        session.add_all([pool, cabin, flat])
        session.flush()  # gives the amenities their ids
        session.add_all(
            [
                ListingAmenity(listing_id=home.id, amenity_id=wifi.id),
                ListingAmenity(listing_id=home.id, amenity_id=pool.id),
            ]
        )


def titles(client, query: str) -> set[str]:
    response = client.get(f"/api/listings?{query}")
    assert response.status_code == 200
    return {card["title"] for card in response.json()["items"]}


@pytest.mark.parametrize(
    ("query", "expected"),
    [
        ("", {"Sea view villa", "Cabin", "Flat"}),
        ("min_price=500000", {"Sea view villa", "Flat"}),  # the minimum itself is included
        ("max_price=500000", {"Sea view villa", "Cabin"}),  # and so is the maximum
        ("min_price=300000&max_price=600000", {"Sea view villa"}),
        ("min_price=900000", set()),
        ("min_price=0&max_price=0", set()),
    ],
)
def test_price_range(client, homes, query, expected):
    assert titles(client, query) == expected


def test_type_of_place(client, homes):
    assert titles(client, "room_type=private_room") == {"Cabin"}
    assert titles(client, "room_type=entire_home") == {"Sea view villa", "Flat"}


def test_any_of_the_chosen_property_types_is_enough(client, homes):
    assert titles(client, "property_type=Cabin") == {"Cabin"}
    assert titles(client, "property_type=Cabin&property_type=Flat") == {"Cabin", "Flat"}
    assert titles(client, "property_type=Houseboat") == set()


def test_a_home_needs_every_chosen_amenity(client, homes):
    assert titles(client, "amenities=wifi") == {"Sea view villa", "Cabin"}
    assert titles(client, "amenities=wifi&amenities=pool") == {"Sea view villa"}
    assert titles(client, "amenities=pool&amenities=pool") == {"Sea view villa"}
    assert titles(client, "amenities=no-such-thing") == set()


def test_filters_combine_with_each_other_and_with_the_search(client, homes):
    assert titles(client, "amenities=wifi&max_price=300000") == {"Cabin"}
    assert titles(client, "amenities=wifi&room_type=entire_home") == {"Sea view villa"}
    assert titles(client, "property_type=Flat&property_type=Villa&min_price=600000") == {"Flat"}
    assert titles(client, "property_type=Flat&amenities=wifi") == set()
    assert titles(client, "location=goa&room_type=private_room&guests=4") == {"Cabin"}
    assert titles(client, "location=delhi&room_type=private_room") == set()


def test_the_count_for_the_show_homes_button(client, homes):
    """The pop-up asks for one card and reads the total."""
    body = client.get("/api/listings?amenities=wifi&page_size=1").json()

    assert (body["total"], body["pages"], len(body["items"])) == (2, 2, 1)


@pytest.mark.parametrize(
    "query",
    [
        "min_price=-1",
        "max_price=cheap",
        "min_price=12.5",
        "min_price=99999999999999999999",
        "min_price=500000&max_price=100000",
        "room_type=castle",
        "property_type=Spaceship",
        "amenities=" + "&amenities=".join(["wifi"] * 21),
    ],
)
def test_the_api_refuses_filters_that_make_no_sense(client, query):
    assert client.get(f"/api/listings?{query}").status_code == 422
