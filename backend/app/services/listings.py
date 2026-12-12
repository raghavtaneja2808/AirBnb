from datetime import date, timedelta
from math import ceil

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.clock import as_utc, today
from app.errors import AppError
from app.models import Amenity, BookedNight, Booking, Listing, ListingAmenity, Review, User
from app.schemas.listings import (
    AmenityInfo,
    HostInfo,
    ListingCard,
    ListingDetail,
    ListingPage,
    ListingSearch,
    PhotoInfo,
    ReviewInfo,
    ReviewPage,
)
from app.services.pricing import calculate_price


def list_listings(session: Session, search: ListingSearch) -> ListingPage:
    conditions = search_conditions(search)
    total = session.scalar(select(func.count()).select_from(Listing).where(*conditions))

    query = (
        select(Listing)
        .where(*conditions)
        .order_by(Listing.created_at.desc(), Listing.id)  # newest first
        .offset((search.page - 1) * search.page_size)
        .limit(search.page_size)
        # Load the photos of every listing with one extra query, not one query per listing.
        .options(selectinload(Listing.photos))
    )
    listings = session.scalars(query).all()

    cards = []
    if search.check_in:
        for listing in listings:
            cards.append(to_card(listing, search.check_in, search.check_out))
    else:
        free_weekends = find_free_weekends(session, [listing.id for listing in listings])
        for listing in listings:
            friday, sunday = free_weekends[listing.id]
            cards.append(to_card(listing, friday, sunday))

    return ListingPage(
        items=cards,
        total=total,
        page=search.page,
        pages=ceil(total / search.page_size),
    )


def search_conditions(search: ListingSearch) -> list:
    """Turn the filters into SQL conditions. A home must match all of them."""
    conditions = [
        Listing.deleted_at.is_(None),
        Listing.is_listed,
        Listing.max_guests >= search.guests,
    ]
    if search.location:
        # icontains ignores capital letters. autoescape makes a typed % an ordinary character.
        in_city = Listing.city.icontains(search.location, autoescape=True)
        in_state = Listing.state.icontains(search.location, autoescape=True)
        conditions.append(or_(in_city, in_state))
    if search.category:
        conditions.append(Listing.category == search.category)
    if search.check_in:
        # Leave out homes with at least one booked night in the stay.
        # The checkout day doesn't count, because nobody sleeps there that night.
        booked_homes = select(BookedNight.listing_id).where(
            BookedNight.night >= search.check_in, BookedNight.night < search.check_out
        )
        conditions.append(Listing.id.not_in(booked_homes))
    conditions += filter_conditions(search)
    return conditions


def filter_conditions(search: ListingSearch) -> list:
    """The conditions for the Filters pop-up: price, type of place, property type and amenities."""
    conditions = []
    if search.min_price is not None:
        conditions.append(Listing.nightly_price >= search.min_price)
    if search.max_price is not None:
        conditions.append(Listing.nightly_price <= search.max_price)
    if search.room_type:
        conditions.append(Listing.room_type == search.room_type)
    if search.property_type:
        conditions.append(Listing.property_type.in_(search.property_type))
    # One condition for each amenity, so a home must have every one of them.
    for slug in search.amenities:
        homes_with_it = (
            select(ListingAmenity.listing_id)
            .join(Amenity, Amenity.id == ListingAmenity.amenity_id)
            .where(Amenity.slug == slug)
        )
        conditions.append(Listing.id.in_(homes_with_it))
    return conditions


def find_free_weekends(session: Session, listing_ids: list[int]) -> dict[int, tuple]:
    """Suggest dates for visitors who haven't chosen any: each home's next free Friday to Sunday.

    A home with no free weekend in the next eight gets (None, None).
    """
    this_day = today()
    days_until_friday = (4 - this_day.weekday()) % 7  # Monday is 0, Friday is 4
    first_friday = this_day + timedelta(days=days_until_friday)
    fridays = [first_friday + timedelta(weeks=week) for week in range(8)]
    last_saturday = fridays[-1] + timedelta(days=1)

    # One query gets the booked nights of all the homes, not one query per home.
    query = select(BookedNight.listing_id, BookedNight.night).where(
        BookedNight.listing_id.in_(listing_ids),
        BookedNight.night.between(first_friday, last_saturday),
    )
    booked = set()
    for listing_id, night in session.execute(query):
        booked.add((listing_id, night))

    weekends = {}
    for listing_id in listing_ids:
        weekends[listing_id] = (None, None)
        for friday in fridays:
            saturday = friday + timedelta(days=1)
            sunday = friday + timedelta(days=2)
            if (listing_id, friday) not in booked and (listing_id, saturday) not in booked:
                weekends[listing_id] = (friday, sunday)
                break
    return weekends


def to_card(
    listing: Listing, check_in: date | None = None, check_out: date | None = None
) -> ListingCard:
    stay_price = None
    if check_in and check_out:
        nights = (check_out - check_in).days
        price = calculate_price(listing.nightly_price, listing.cleaning_fee, nights)
        stay_price = price.total_price

    rating = average(listing.rating_sum, listing.rating_count)
    return ListingCard(
        id=listing.id,
        title=listing.title,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        nightly_price=listing.nightly_price,
        rating=rating,
        rating_count=listing.rating_count,
        is_guest_favourite=is_highly_rated(rating, listing.rating_count, min_reviews=5),
        photos=[PhotoInfo(id=photo.id, url=photo.url) for photo in listing.photos],
        check_in=check_in,
        check_out=check_out,
        stay_price=stay_price,
    )


def average(rating_sum: int, rating_count: int) -> float | None:
    if rating_count == 0:
        return None
    return round(rating_sum / rating_count, 2)


def is_highly_rated(rating: float | None, rating_count: int, min_reviews: int) -> bool:
    """Decides the "Guest favourite" badge of a home and the "Superhost" badge of a host."""
    if rating is None:
        return False
    return rating >= 4.8 and rating_count >= min_reviews


def find_listing(session: Session, listing_id: int, *options) -> Listing:
    """Load one home, or answer 404 if it doesn't exist or its host deleted or hid it.

    `options` say which related rows, such as photos, to load with it.
    """
    listing = session.get(Listing, listing_id, options=options)
    if listing is None or listing.deleted_at or not listing.is_listed:
        raise AppError(404, "listing_not_found", "This home is no longer available.")
    return listing


def get_listing_detail(session: Session, listing_id: int) -> ListingDetail:
    listing = find_listing(
        session,
        listing_id,
        joinedload(Listing.host),  # the one host comes in the same query
        selectinload(Listing.photos),  # each list comes in one extra query
        selectinload(Listing.amenities),
    )
    rating = average(listing.rating_sum, listing.rating_count)
    return ListingDetail(
        id=listing.id,
        title=listing.title,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        nightly_price=listing.nightly_price,
        rating=rating,
        rating_count=listing.rating_count,
        is_guest_favourite=is_highly_rated(rating, listing.rating_count, min_reviews=5),
        photos=[PhotoInfo(id=photo.id, url=photo.url) for photo in listing.photos],
        description=listing.description,
        room_type=listing.room_type,
        # Two decimals is about one kilometre. The exact address stays private until booking.
        lat=round(listing.lat, 2),
        lng=round(listing.lng, 2),
        max_guests=listing.max_guests,
        bedrooms=listing.bedrooms,
        beds=listing.beds,
        bathrooms=listing.bathrooms,
        star_counts=count_stars(session, listing.id),
        amenities=[AmenityInfo(slug=a.slug, label=a.label) for a in listing.amenities],
        host=describe_host(session, listing.host),
    )


def count_stars(session: Session, listing_id: int) -> list[int]:
    """How many 1, 2, 3, 4 and 5 star reviews a home has, in that order."""
    query = (
        select(Review.rating, func.count())
        .where(Review.listing_id == listing_id)
        .group_by(Review.rating)
    )
    star_counts = [0, 0, 0, 0, 0]
    for stars, count in session.execute(query):
        star_counts[stars - 1] = count
    return star_counts


def describe_host(session: Session, host: User) -> HostInfo:
    query = select(func.sum(Listing.rating_sum), func.sum(Listing.rating_count)).where(
        Listing.host_id == host.id, Listing.deleted_at.is_(None)
    )
    rating_sum, rating_count = session.execute(query).one()
    # The sum of no rows is NULL, which Python sees as None. A host without homes has 0 reviews.
    rating_sum = rating_sum or 0
    rating_count = rating_count or 0
    rating = average(rating_sum, rating_count)
    return HostInfo(
        id=host.id,
        name=host.name.split()[0],  # first names only, for privacy
        bio=host.bio,
        joined_at=as_utc(host.created_at),
        rating=rating,
        rating_count=rating_count,
        is_superhost=is_highly_rated(rating, rating_count, min_reviews=10),
    )


def list_amenities(session: Session) -> list[AmenityInfo]:
    """Every amenity a home can have, for the host's form and the search filters."""
    amenities = session.scalars(select(Amenity).order_by(Amenity.id))
    return [AmenityInfo(slug=a.slug, label=a.label) for a in amenities]


def list_reviews(session: Session, listing_id: int, page: int, page_size: int) -> ReviewPage:
    listing = find_listing(session, listing_id)
    query = (
        select(Review)
        .where(Review.listing_id == listing.id)
        .order_by(Review.created_at.desc(), Review.id.desc())  # newest first
        .offset((page - 1) * page_size)
        .limit(page_size)
        # Load each review's booking and guest in the same query.
        .options(joinedload(Review.booking).joinedload(Booking.guest))
    )

    items = []
    for review in session.scalars(query):
        guest = review.booking.guest
        item = ReviewInfo(
            id=review.id,
            guest_name=guest.name.split()[0],  # first names only, for privacy
            guest_joined_at=as_utc(guest.created_at),
            rating=review.rating,
            body=review.body,
            created_at=as_utc(review.created_at),
        )
        items.append(item)

    return ReviewPage(
        items=items,
        total=listing.rating_count,
        page=page,
        pages=ceil(listing.rating_count / page_size),
    )


def list_booked_nights(session: Session, listing_id: int) -> list[date]:
    """The nights the calendar must block. Past nights don't matter any more."""
    listing = find_listing(session, listing_id)
    query = (
        select(BookedNight.night)
        .where(BookedNight.listing_id == listing.id, BookedNight.night >= today())
        .order_by(BookedNight.night)
    )
    return list(session.scalars(query))
