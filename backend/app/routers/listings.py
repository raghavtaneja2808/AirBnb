from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query

from app.dependencies import ListingId, Read
from app.schemas.listings import AmenityInfo, ListingDetail, ListingPage, ListingSearch, ReviewPage
from app.services.bookings import quote_stay
from app.services.listings import (
    find_listing,
    get_listing_detail,
    list_amenities,
    list_booked_nights,
    list_listings,
    list_reviews,
)
from app.services.pricing import Price

router = APIRouter(prefix="/api", tags=["listings"])


@router.get("/amenities")
def get_amenities(session: Read) -> list[AmenityInfo]:
    return list_amenities(session)


@router.get("/listings")
def get_listings(session: Read, search: Annotated[ListingSearch, Query()]) -> ListingPage:
    return list_listings(session, search)


@router.get("/listings/{listing_id}")
def get_listing(session: Read, listing_id: ListingId) -> ListingDetail:
    return get_listing_detail(session, listing_id)


@router.get("/listings/{listing_id}/reviews")
def get_reviews(
    session: Read,
    listing_id: ListingId,
    page: Annotated[int, Query(ge=1, le=1000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 6,
) -> ReviewPage:
    return list_reviews(session, listing_id, page, page_size)


@router.get("/listings/{listing_id}/booked-nights")
def get_booked_nights(session: Read, listing_id: ListingId) -> list[date]:
    return list_booked_nights(session, listing_id)


@router.get("/listings/{listing_id}/quote")
def get_quote(session: Read, listing_id: ListingId, check_in: date, check_out: date) -> Price:
    """The price of a stay. Only the server calculates prices; the website just shows them."""
    listing = find_listing(session, listing_id)
    return quote_stay(session, listing, check_in, check_out)
