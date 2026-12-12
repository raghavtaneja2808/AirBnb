from math import ceil

from sqlalchemy import ColumnElement, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models import BookedNight, Listing
from app.schemas.listings import ListingCard, ListingPage, ListingSearch
from app.services.pricing import calculate_price


def list_listings(session: Session, search: ListingSearch) -> ListingPage:
    conditions = search_conditions(search)
    total = session.scalar(select(func.count()).select_from(Listing).where(*conditions))
    listings = session.scalars(
        select(Listing)
        .where(*conditions)
        .order_by(Listing.id.desc())  # newest first
        .offset((search.page - 1) * search.page_size)
        .limit(search.page_size)
        # Load the photos of every listing with one extra query, not one query per listing.
        .options(selectinload(Listing.photos))
    )
    nights = (search.check_out - search.check_in).days if search.check_in else None
    return ListingPage(
        items=[to_card(listing, nights) for listing in listings],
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


def to_card(listing: Listing, nights: int | None = None) -> ListingCard:
    rating = average_rating(listing)
    stay_price = None
    if nights:
        price = calculate_price(listing.nightly_price, listing.cleaning_fee, nights)
        stay_price = price.total_price
    return ListingCard(
        id=listing.id,
        title=listing.title,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        nightly_price=listing.nightly_price,
        stay_price=stay_price,
        rating=rating,
        rating_count=listing.rating_count,
        is_guest_favourite=rating is not None and rating >= 4.8 and listing.rating_count >= 5,
        photos=[photo.url for photo in listing.photos],
    )


def average_rating(listing: Listing) -> float | None:
    if listing.rating_count == 0:
        return None
    return round(listing.rating_sum / listing.rating_count, 2)
