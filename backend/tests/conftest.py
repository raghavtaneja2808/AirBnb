import pytest
from sqlalchemy.orm import sessionmaker

from app.database import make_engine
from app.models import Base, Listing, User


@pytest.fixture
def engine(tmp_path):
    """A new, empty database file for each test."""
    engine = make_engine(f"sqlite:///{tmp_path}/test.db")
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def write_session(engine):
    return sessionmaker(engine.execution_options(begin_mode="IMMEDIATE"), expire_on_commit=False)


@pytest.fixture
def home(write_session) -> Listing:
    """A home for 4 at 5,000 rupees a night. User 1 is the host; users 2 to 21 are guests."""
    with write_session.begin() as session:
        session.add_all(
            User(id=n, name=f"User {n}", email=f"user{n}@example.com", password_hash="-")
            for n in range(1, 22)
        )
        session.flush()
        listing = Listing(
            host_id=1,
            title="Sea view villa",
            description="Close to the beach.",
            property_type="Villa",
            room_type="entire_home",
            category="beach",
            city="Goa",
            state="Goa",
            lat=15.5,
            lng=73.8,
            max_guests=4,
            bedrooms=2,
            beds=2,
            bathrooms=2,
            nightly_price=500_000,
            cleaning_fee=100_000,
        )
        session.add(listing)
    return listing
