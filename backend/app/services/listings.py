from math import ceil

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models import Listing
from app.schemas.listings import ListingCard, ListingPage


def list_listings(
    session: Session, city: str | None, category: str | None, page: int, page_size: int
) -> ListingPage:
    conditions = [Listing.deleted_at.is_(None)]
    if city:
        conditions.append(Listing.city == city)
    if category:
        conditions.append(Listing.category == category)

    total = session.scalar(select(func.count()).select_from(Listing).where(*conditions))
    listings = session.scalars(
        select(Listing)
        .where(*conditions)
        .order_by(Listing.id.desc())  # newest first
        .offset((page - 1) * page_size)
        .limit(page_size)
        # Load the photos of every listing with one extra query, not one query per listing.
        .options(selectinload(Listing.photos))
    )
    return ListingPage(
        items=[to_card(listing) for listing in listings],
        total=total,
        page=page,
        pages=ceil(total / page_size),
    )


def to_card(listing: Listing) -> ListingCard:
    rating = average_rating(listing)
    return ListingCard(
        id=listing.id,
        title=listing.title,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        nightly_price=listing.nightly_price,
        rating=rating,
        rating_count=listing.rating_count,
        is_guest_favourite=rating is not None and rating >= 4.8 and listing.rating_count >= 5,
        photos=[photo.url for photo in listing.photos],
    )


def average_rating(listing: Listing) -> float | None:
    if listing.rating_count == 0:
        return None
    return round(listing.rating_sum / listing.rating_count, 2)
