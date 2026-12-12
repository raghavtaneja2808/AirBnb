"""The wishlist endpoints: saving homes with a heart."""

import pytest

from app.models import Listing, ListingPhoto
from tests.conftest import make_home


@pytest.fixture(autouse=True)
def photo(home, write_session):
    with write_session.begin() as session:
        session.add(ListingPhoto(listing_id=home.id, position=0, url="https://example.com/a.jpg"))


def add_second_home(write_session) -> int:
    with write_session.begin() as session:
        listing = make_home()
        listing.title = "Mountain cabin"
        session.add(listing)
        session.flush()
        session.add(
            ListingPhoto(listing_id=listing.id, position=0, url="https://example.com/b.jpg")
        )
        return listing.id


def saved_titles(client) -> list[str]:
    return [card["title"] for card in client.get("/api/wishlist").json()]


def test_a_saved_home_appears_as_a_card(client, log_in, home):
    log_in(2)

    assert client.put(f"/api/wishlist/{home.id}").status_code == 200

    [card] = client.get("/api/wishlist").json()
    assert card["id"] == home.id
    assert card["title"] == "Sea view villa"
    assert card["photos"] == [{"id": card["photos"][0]["id"], "url": "https://example.com/a.jpg"}]
    assert card["stay_price"] is not None  # the next free weekend, like on the home page


def test_the_newest_heart_comes_first(client, log_in, home, write_session):
    cabin_id = add_second_home(write_session)
    log_in(2)

    client.put(f"/api/wishlist/{home.id}")
    client.put(f"/api/wishlist/{cabin_id}")

    assert saved_titles(client) == ["Mountain cabin", "Sea view villa"]


def test_saving_or_removing_twice_is_fine(client, log_in, home):
    log_in(2)

    assert client.put(f"/api/wishlist/{home.id}").status_code == 200
    assert client.put(f"/api/wishlist/{home.id}").status_code == 200
    assert saved_titles(client) == ["Sea view villa"]

    assert client.delete(f"/api/wishlist/{home.id}").status_code == 200
    assert client.delete(f"/api/wishlist/{home.id}").status_code == 200
    assert saved_titles(client) == []


def test_another_user_cant_see_my_hearts(client, log_in, home):
    log_in(2)
    client.put(f"/api/wishlist/{home.id}")
    log_in(3)

    assert saved_titles(client) == []
    client.delete(f"/api/wishlist/{home.id}")  # removes only user 3's heart, which isn't there

    log_in(2)
    assert saved_titles(client) == ["Sea view villa"]


def test_a_missing_or_hidden_home_cannot_be_saved(client, log_in, home, write_session):
    log_in(2)
    assert client.put("/api/wishlist/999").status_code == 404

    with write_session.begin() as session:
        session.get(Listing, home.id).is_listed = False

    response = client.put(f"/api/wishlist/{home.id}")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "listing_not_found"


@pytest.mark.parametrize("host_action", ["hide", "remove"])
def test_a_saved_home_disappears_when_its_host_hides_or_removes_it(
    client, log_in, home, write_session, host_action
):
    log_in(2)
    client.put(f"/api/wishlist/{home.id}")

    with write_session.begin() as session:
        listing = session.get(Listing, home.id)
        if host_action == "hide":
            listing.is_listed = False
        else:
            listing.deleted_at = listing.created_at

    assert saved_titles(client) == []


def test_the_wishlist_needs_a_login(client, home):
    assert client.get("/api/wishlist").status_code == 401
    assert client.put(f"/api/wishlist/{home.id}").status_code == 401
    assert client.delete(f"/api/wishlist/{home.id}").status_code == 401


def test_bad_ids_are_refused(client, log_in):
    log_in(2)
    assert client.put("/api/wishlist/0").status_code == 422
    assert client.put("/api/wishlist/abc").status_code == 422
