import pytest
from sqlalchemy import select

from app.models import Amenity, Listing, ListingPhoto, User
from app.services.accounts import start_login
from app.services.bookings import cancel_booking, create_booking
from tests.test_bookings import stay

FORM = {
    "property_type": "Cottage",
    "room_type": "entire_home",
    "city": "Shimla",
    "state": "Himachal Pradesh",
    "lat": 31.1048,
    "lng": 77.1734,
    "max_guests": 3,
    "bedrooms": 1,
    "beds": 2,
    "bathrooms": 1,
    "amenities": ["wifi"],
    "photos": ["https://example.com/a.jpg", "https://example.com/b.jpg"],
    "title": "Pine cottage",
    "description": "Quiet and green.",
    "nightly_price": 450_000,
    "cleaning_fee": 50_000,
    "is_listed": True,
}


@pytest.fixture
def log_in(client, home, write_session):
    """log_in(1) makes the browser act as user 1, who owns `home`."""
    with write_session.begin() as session:
        session.add_all([Amenity(slug="wifi", label="Wifi"), Amenity(slug="pool", label="Pool")])

    def act_as(user_id: int) -> None:
        client.cookies.set("login_token", start_login(write_session, user_id))

    return act_as


def test_adding_a_home_shows_it_to_guests_and_makes_you_a_host(client, log_in, write_session):
    log_in(2)

    response = client.post("/api/host/listings", json=FORM)

    assert response.status_code == 201
    home_id = response.json()["id"]
    assert client.get(f"/api/host/listings/{home_id}").json() == FORM | {"id": home_id}
    public = client.get(f"/api/listings/{home_id}").json()
    assert public["title"] == "Pine cottage"
    assert [amenity["slug"] for amenity in public["amenities"]] == ["wifi"]
    assert client.get("/api/auth/me").json()["is_host"] is True


def test_editing_a_home(client, log_in):
    log_in(2)
    home_id = client.post("/api/host/listings", json=FORM).json()["id"]
    path = f"/api/host/listings/{home_id}"
    changes = FORM | {
        "title": "Cedar cottage",
        "amenities": ["pool"],
        "photos": ["https://example.com/b.jpg", "https://example.com/c.jpg"],
        "nightly_price": 500_000,
    }

    assert client.put(path, json=changes).status_code == 200

    assert client.get(path).json() == changes | {"id": home_id}


def test_photo_ids_stay_the_same_when_the_photos_do(client, log_in):
    log_in(2)
    home_id = client.post("/api/host/listings", json=FORM).json()["id"]
    before = client.get(f"/api/listings/{home_id}").json()["photos"]

    client.put(f"/api/host/listings/{home_id}", json=FORM | {"title": "New title"})

    assert client.get(f"/api/listings/{home_id}").json()["photos"] == before


def test_an_unlisted_home_is_hidden_from_guests_but_not_from_its_host(client, log_in):
    log_in(2)
    home_id = client.post("/api/host/listings", json=FORM | {"is_listed": False}).json()["id"]

    assert client.get(f"/api/listings/{home_id}").status_code == 404
    assert client.get("/api/listings?location=Shimla").json()["total"] == 0
    assert client.get("/api/host/listings").json()[0]["is_listed"] is False


def test_removing_a_home_keeps_the_row_for_past_guests(client, log_in, write_session):
    log_in(2)
    home_id = client.post("/api/host/listings", json=FORM).json()["id"]

    assert client.delete(f"/api/host/listings/{home_id}").status_code == 200

    assert client.get(f"/api/listings/{home_id}").status_code == 404
    assert client.get("/api/host/listings").json() == []
    with write_session() as session:
        assert session.get(Listing, home_id).deleted_at is not None


def test_a_home_with_upcoming_guests_cannot_be_removed(client, log_in, home, write_session):
    booking = create_booking(write_session, 2, stay(home, 5, 7))
    log_in(1)

    refused = client.delete(f"/api/host/listings/{home.id}")
    cancel_booking(write_session, 2, booking.id)
    allowed = client.delete(f"/api/host/listings/{home.id}")

    assert refused.json()["error"]["code"] == "has_bookings"
    assert allowed.status_code == 200


def test_nobody_can_touch_another_hosts_home(client, log_in, home, write_session):
    log_in(2)
    path = f"/api/host/listings/{home.id}"

    assert client.get(path).status_code == 404
    assert client.put(path, json=FORM).status_code == 404
    assert client.delete(path).status_code == 404
    with write_session() as session:
        assert session.get(Listing, home.id).title == "Sea view villa"


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/listings"),
        ("POST", "/listings"),
        ("GET", "/listings/1"),
        ("PUT", "/listings/1"),
        ("DELETE", "/listings/1"),
        ("GET", "/reservations"),
    ],
)
def test_hosting_needs_a_login(client, method, path):
    body = FORM if method in ("POST", "PUT") else None
    assert client.request(method, f"/api/host{path}", json=body).status_code == 401


@pytest.mark.parametrize(
    "change",
    [
        {"title": "  "},
        {"title": "x" * 51},
        {"photos": []},
        {"photos": ["javascript:alert(1)"]},
        {"nightly_price": 0},
        {"nightly_price": 10_050},  # half a rupee
        {"max_guests": 17},
        {"property_type": "Spaceship"},
        {"lat": 51.5},  # London
    ],
)
def test_a_bad_form_is_refused(client, log_in, write_session, change):
    log_in(2)

    assert client.post("/api/host/listings", json=FORM | change).status_code == 422

    with write_session() as session:
        assert session.scalar(select(User).where(User.id == 2)).is_host is False


def test_the_host_sees_who_booked_and_what_it_pays(client, log_in, home, write_session):
    photo = ListingPhoto(listing_id=home.id, position=0, url="https://example.com/a.jpg")
    with write_session.begin() as session:
        session.add(photo)
    create_booking(write_session, 2, stay(home, 5, 7))
    cancelled = create_booking(write_session, 3, stay(home, 1, 2))
    cancel_booking(write_session, 3, cancelled.id)
    log_in(1)

    first, second = client.get("/api/host/reservations").json()

    assert (first["guest_name"], first["is_cancelled"]) == ("User 3", True)
    assert (second["guest_name"], second["is_cancelled"]) == ("User 2", False)
    assert second["payout"] == 1_100_000  # 2 x 5,000 + 1,000 cleaning, without the service fee
    log_in(2)
    assert client.get("/api/host/reservations").json() == []


def test_the_list_of_amenities(client, log_in):
    assert client.get("/api/amenities").json() == [
        {"slug": "wifi", "label": "Wifi"},
        {"slug": "pool", "label": "Pool"},
    ]
