from datetime import date, timedelta
from math import ceil

from sqlalchemy import ColumnElement, func, or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.clock import today
from app.errors import AppError
from app.models import BookedNight, Booking, Listing, Review, User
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
    listings = session.scalars(
        select(Listing)
        .where(*conditions)
        .order_by(Listing.created_at.desc(), Listing.id)  # newest first
        .offset((search.page - 1) * search.page_size)
        .limit(search.page_size)
        # Load the photos of every listing with one extra query, not one query per listing.
        .options(selectinload(Listing.photos))
    ).all()
    if search.check_in:
        stays = {listing.id: (search.check_in, search.check_out) for listing in listings}
    else:
        stays = find_free_weekends(session, [listing.id for listing in listings])
    return ListingPage(
        items=[to_card(listing, *stays.get(listing.id, (None, None))) for listing in listings],
        total=total,
        page=search.page,
        pages=ceil(total / search.page_size),
    )


def search_conditions(search: ListingSearch) -> list[ColumnElement[bool]]:
    """Turn the filters into SQL conditions. A home must match all of them."""
    conditions = [Listing.deleted_at.is_(None), Listing.max_guests >= search.guests]
    if search.location:
        conditions.append(
            or_(
                Listing.city.icontains(search.location, autoescape=True),
                Listing.state.icontains(search.location, autoescape=True),
            )
        )
    if search.category:
        conditions.append(Listing.category == search.category)
    if search.check_in:
        # Leave out homes with at least one booked night in the stay.
        # The checkout day doesn't count, because nobody sleeps there that night.
        booked = select(BookedNight.night).where(
            BookedNight.listing_id == Listing.id,
            BookedNight.night >= search.check_in,
            BookedNight.night < search.check_out,
        )
        conditions.append(~booked.exists())
    return conditions


def find_free_weekends(session: Session, listing_ids: list[int]) -> dict[int, tuple[date, date]]:
    """Suggest dates for visitors who haven't chosen any: each home's next free Friday to Sunday.

    One query covers all the homes. A home with no free weekend in two months is left out.
    """
    this_day = today()
    friday = this_day + timedelta(days=(4 - this_day.weekday()) % 7)  # Monday is 0, Friday is 4
    fridays = [friday + timedelta(weeks=week) for week in range(8)]
    taken = set(
        session.execute(
            select(BookedNight.listing_id, BookedNight.night).where(
                BookedNight.listing_id.in_(listing_ids),
                BookedNight.night.between(fridays[0], fridays[-1] + timedelta(days=1)),
            )
        ).tuples()
    )
    weekends = {}
    for listing_id in listing_ids:
        for friday in fridays:
            saturday, sunday = friday + timedelta(days=1), friday + timedelta(days=2)
            if taken.isdisjoint({(listing_id, friday), (listing_id, saturday)}):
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
    return ListingCard(
        **summary(listing), check_in=check_in, check_out=check_out, stay_price=stay_price
    )


def summary(listing: Listing) -> dict:
    """The fields of ListingSummary. A card and the full page both start from these."""
    rating = average(listing.rating_sum, listing.rating_count)
    return {
        "id": listing.id,
        "title": listing.title,
        "property_type": listing.property_type,
        "city": listing.city,
        "state": listing.state,
        "nightly_price": listing.nightly_price,
        "rating": rating,
        "rating_count": listing.rating_count,
        "is_guest_favourite": rating is not None and rating >= 4.8 and listing.rating_count >= 5,
        "photos": [PhotoInfo(id=photo.id, url=photo.url) for photo in listing.photos],
    }


def average(rating_sum: int, rating_count: int) -> float | None:
    return round(rating_sum / rating_count, 2) if rating_count else None


def find_listing(session: Session, listing_id: int, *options) -> Listing:
    """Load one home, or answer 404 if it doesn't exist or its host deleted it."""
    listing = session.get(Listing, listing_id, options=options)
    if listing is None or listing.deleted_at:
        raise AppError(404, "listing_not_found", "This home is no longer available.")
    return listing


def get_listing_detail(session: Session, listing_id: int) -> ListingDetail:
    listing = find_listing(
        session,
        listing_id,
        joinedload(Listing.host),
        selectinload(Listing.photos),
        selectinload(Listing.amenities),
    )
    reviews_by_stars = dict(
        session.execute(
            select(Review.rating, func.count())
            .where(Review.listing_id == listing.id)
            .group_by(Review.rating)
        ).all()
    )
    return ListingDetail(
        **summary(listing),
        description=listing.description,
        room_type=listing.room_type,
        # Two decimals is about one kilometre. The exact address stays private until booking.
        lat=round(listing.lat, 2),
        lng=round(listing.lng, 2),
        max_guests=listing.max_guests,
        bedrooms=listing.bedrooms,
        beds=listing.beds,
        bathrooms=listing.bathrooms,
        star_counts=[reviews_by_stars.get(stars, 0) for stars in range(1, 6)],
        amenities=[AmenityInfo(slug=a.slug, label=a.label) for a in listing.amenities],
        host=describe_host(session, listing.host),
    )


def describe_host(session: Session, host: User) -> HostInfo:
    # coalesce() turns the sum of no rows, which SQL calls NULL, into 0.
    rating_sum, rating_count = session.execute(
        select(
            func.coalesce(func.sum(Listing.rating_sum), 0),
            func.coalesce(func.sum(Listing.rating_count), 0),
        ).where(Listing.host_id == host.id, Listing.deleted_at.is_(None))
    ).one()
    rating = average(rating_sum, rating_count)
    return HostInfo(
        id=host.id,
        name=host.name.split()[0],  # first names only, for privacy
        bio=host.bio,
        joined_at=host.created_at,
        rating=rating,
        rating_count=rating_count,
        is_superhost=rating is not None and rating >= 4.8 and rating_count >= 10,
    )


def list_reviews(session: Session, listing_id: int, page: int, page_size: int) -> ReviewPage:
    listing = find_listing(session, listing_id)
    reviews = session.scalars(
        select(Review)
        .where(Review.listing_id == listing.id)
        .order_by(Review.created_at.desc(), Review.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        # Load each review's booking and guest in the same query.
        .options(joinedload(Review.booking).joinedload(Booking.guest))
    )
    return ReviewPage(
        items=[
            ReviewInfo(
                id=review.id,
                guest_name=review.booking.guest.name.split()[0],  # first names only, for privacy
                guest_joined_at=review.booking.guest.created_at,
                rating=review.rating,
                body=review.body,
                created_at=review.created_at,
            )
            for review in reviews
        ],
        total=listing.rating_count,
        page=page,
        pages=ceil(listing.rating_count / page_size),
    )


def list_booked_nights(session: Session, listing_id: int) -> list[date]:
    """The nights the calendar must block. Past nights don't matter any more."""
    listing = find_listing(session, listing_id)
    return list(
        session.scalars(
            select(BookedNight.night)
            .where(BookedNight.listing_id == listing.id, BookedNight.night >= today())
            .order_by(BookedNight.night)
        )
    )
