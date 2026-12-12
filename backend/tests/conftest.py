import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app import dependencies
from app.database import make_engine, make_write_session, read_session
from app.main import app
from app.models import Base, Listing, User
from app.services.accounts import start_login


@pytest.fixture
def engine(tmp_path):
    """A new, empty database file for each test."""
    engine = make_engine(f"sqlite:///{tmp_path}/test.db")
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def write_session(engine):
    return make_write_session(engine)


@pytest.fixture
def client(engine, write_session):
    """A browser that talks to our API, using the test database. It remembers cookies."""

    def read():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[read_session] = read
    app.dependency_overrides[dependencies.write_session] = lambda: write_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def make_home() -> Listing:
    """A home for 4 at 5,000 rupees a night, owned by user 1."""
    return Listing(
        host_id=1,
        title="Sea view villa",
        description="Close to the beach.",
        property_type="Villa",
        room_type="entire_home",
        category="beach",
        city="Goa",
        state="Goa",
        lat=15.54321,
        lng=73.81234,
        max_guests=4,
        bedrooms=2,
        beds=2,
        bathrooms=2,
        nightly_price=500_000,
        cleaning_fee=100_000,
    )


@pytest.fixture
def home(write_session) -> Listing:
    """A saved home. User 1 is the host; users 2 to 21 are guests."""
    with write_session.begin() as session:
        session.add_all(
            User(id=n, name=f"User {n}", email=f"user{n}@example.com", password_hash="-")
            for n in range(1, 22)
        )
        session.flush()
        listing = make_home()
        session.add(listing)
    return listing


@pytest.fixture
def log_in(client, home, write_session):
    """log_in(1) makes the browser act as user 1, who owns `home`."""

    def act_as(user_id: int) -> None:
        client.cookies.set("login_token", start_login(write_session, user_id))

    return act_as
