"""Fill the database with sample data.

uv run python -m app.seed.run           add sample data if the database is empty
uv run python -m app.seed.run --reset   delete everything, then add sample data
"""

import argparse
import random
from datetime import UTC, date, datetime, time, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.clock import INDIA, today, utc_now
from app.database import WriteSession, engine
from app.models import Amenity, Base, Booking, Listing, ListingPhoto, Review, User, new_id
from app.seed import data
from app.services.accounts import hash_password
from app.services.bookings import insert_booking, nights_between
from app.services.pricing import calculate_price

# Every sample account has this password, so you can try the site as any guest or host.
# The README and the login form's demo buttons use it too.
DEMO_PASSWORD = "demo-stays"


def seed(session: Session) -> None:
    # A fixed starting number gives the same "random" data on every run.
    rng = random.Random(7)
    hosts = add_people(session, data.HOSTS, is_host=True)
    guests = add_people(session, [(name, "") for name in data.GUESTS], is_host=False)
    # The nights each guest is already away, so nobody sleeps in two homes at once.
    calendars = {guest.id: set() for guest in guests}
    amenities = {slug: Amenity(slug=slug, label=label) for slug, label in data.AMENITIES}
    session.add_all(amenities.values())

    homes = list(data.HOMES)
    rng.shuffle(homes)  # mix the cities on the home page
    for number, home in enumerate(homes):
        listing = make_listing(rng, home, rng.choice(hosts), amenities)
        # One new home a week, all of them older than the oldest review.
        listing.created_at = utc_now() - timedelta(days=250 + 7 * (len(homes) - number))
        session.add(listing)
        session.flush()
        add_stays(session, rng, listing, calendars)


def add_people(session: Session, people: list[tuple[str, str]], is_host: bool) -> list[User]:
    # Separate from the main random numbers, so changing this leaves the rest of the data alone.
    rng = random.Random(len(people))
    password_hash = hash_password(DEMO_PASSWORD)
    users = []
    for name, bio in people:
        first_name = name.split()[0]
        user = User(
            name=name,
            email=f"{first_name.lower()}@example.com",
            password_hash=password_hash,
            bio=bio,
            is_host=is_host,
            created_at=utc_now() - timedelta(days=rng.randint(200, 3000)),
        )
        users.append(user)
    session.add_all(users)
    session.flush()
    return users


def make_listing(
    rng: random.Random, home: tuple, host: User, amenities: dict[str, Amenity]
) -> Listing:
    city, title, property_type, category, bedrooms, rupees, cover, introduction = home
    state, lat, lng = data.CITIES[city]
    # Ids that depend only on the title, so links to a sample home still work after --reset.
    ids = random.Random(title)
    listing_id = new_id(ids)

    pictures = [cover, rng.choice(data.LIVING_ROOMS)]
    pictures += rng.sample(data.BEDROOMS, 2)
    pictures += [rng.choice(data.KITCHENS), rng.choice(data.BATHROOMS)]
    photos = []
    for position, picture in enumerate(pictures):
        photo = ListingPhoto(
            id=new_id(ids),
            position=position,
            url=f"https://images.unsplash.com/photo-{picture}",
            alt_text=f"{title}, photo {position + 1}",
        )
        photos.append(photo)

    bedroom_word = "bedroom" if bedrooms == 1 else "bedrooms"
    return Listing(
        id=listing_id,
        host_id=host.id,
        title=title,
        description=(
            f"{introduction}\n\n"
            f"The home has {bedrooms} {bedroom_word}, a living room and a "
            "kitchen stocked with the basics. Linen and towels are included.\n\n"
            f"We are happy to share our favourite places to eat and walk in {city}."
        ),
        property_type=property_type,
        room_type="private_room" if "private room" in title else "entire_home",
        category=category,
        city=city,
        state=state,
        # Spread homes around the city centre, a few kilometres apart.
        lat=lat + rng.uniform(-0.03, 0.03),
        lng=lng + rng.uniform(-0.03, 0.03),
        max_guests=bedrooms * 2,
        bedrooms=bedrooms,
        beds=bedrooms + rng.randint(0, 1),
        bathrooms=max(1, bedrooms - 1),
        nightly_price=rupees * 100,
        cleaning_fee=rupees // 1000 * 100 * 100,  # 100 rupees for every full 1,000 of the price
        photos=photos,
        amenities=choose_amenities(rng, category, f"{title} {introduction}", amenities),
    )


def choose_amenities(
    rng: random.Random, category: str, text: str, amenities: dict[str, Amenity]
) -> list[Amenity]:
    always = {"wifi", "kitchen", "smoke-alarm"}
    if category == "pools":
        always.add("pool")
    if category in ("mountains", "cabins"):
        always.add("fireplace")
    others = sorted(set(amenities) - always)
    chosen = always | set(rng.sample(others, 6))
    if "pool" in text.lower():
        chosen.add("pool")  # a home that writes about its pool must also list it
    return [amenities[slug] for slug in sorted(chosen)]


def add_stays(
    session: Session, rng: random.Random, listing: Listing, calendars: dict[int, set[date]]
) -> None:
    """Walk back from today adding finished, reviewed stays, then forward adding upcoming ones."""
    # About half the homes are excellent and only get five-star reviews.
    reviews = data.REVIEWS
    if rng.random() < 0.5:
        reviews = [(stars, text) for stars, text in data.REVIEWS if stars == 5]

    check_out = today() - timedelta(days=rng.randint(1, 6))
    for stars, text in rng.sample(reviews, rng.randint(4, 9)):
        nights = rng.randint(1, 5)
        check_in = check_out - timedelta(days=nights)
        booking = add_stay(session, rng, listing, calendars, check_in, nights)
        if booking is None:
            continue
        session.add(
            Review(
                booking_id=booking.id,
                listing_id=listing.id,
                rating=stars,
                body=text,
                created_at=india_time(check_out, hour=18),
            )
        )
        listing.rating_sum += stars
        listing.rating_count += 1
        check_out = check_in - timedelta(days=rng.randint(0, 20))

    check_in = today() + timedelta(days=rng.randint(2, 12))
    for _ in range(rng.randint(1, 3)):
        nights = rng.randint(2, 5)
        add_stay(session, rng, listing, calendars, check_in, nights)
        check_in += timedelta(days=nights + rng.randint(0, 14))


def add_stay(
    session: Session,
    rng: random.Random,
    listing: Listing,
    calendars: dict[int, set[date]],
    check_in: date,
    nights: int,
) -> Booking | None:
    """Book a guest who is free on those nights. Returns None if nobody is."""
    check_out = check_in + timedelta(days=nights)
    stay = nights_between(check_in, check_out)
    # isdisjoint() is true when the two have no night in common.
    free_guests = [guest for guest, away in calendars.items() if away.isdisjoint(stay)]
    if not free_guests:
        return None
    guest_id = rng.choice(free_guests)
    calendars[guest_id].update(stay)

    booked_on = min(check_in - timedelta(days=30), today() - timedelta(days=1))
    price = calculate_price(listing.nightly_price, listing.cleaning_fee, nights)
    booking = Booking(
        listing_id=listing.id,
        guest_id=guest_id,
        check_in=check_in,
        check_out=check_out,
        guest_count=rng.randint(1, listing.max_guests),
        request_key=f"seed-{listing.id}-{check_in}",
        created_at=india_time(booked_on, hour=12),
        nights=price.nights,
        nightly_price=price.nightly_price,
        cleaning_fee=price.cleaning_fee,
        service_fee=price.service_fee,
        total_price=price.total_price,
    )
    insert_booking(session, booking)
    return booking


def india_time(day: date, hour: int) -> datetime:
    """An hour of the day in India, turned into UTC because that is what we save."""
    return datetime.combine(day, time(hour), INDIA).astimezone(UTC)


def main() -> None:
    parser = argparse.ArgumentParser(description="Add sample data.")
    parser.add_argument("--reset", action="store_true", help="delete all data first")
    if parser.parse_args().reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)

    with WriteSession.begin() as session:
        if session.scalar(select(User.id).limit(1)):
            print("The database already has data. Use --reset to start again.")
            return
        seed(session)
    print(f"Added {len(data.HOMES)} homes.")


if __name__ == "__main__":
    main()
