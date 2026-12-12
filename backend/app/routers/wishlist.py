"""The logged-in user's wishlist: the homes they saved with a heart."""

from fastapi import APIRouter

from app.dependencies import ListingId, LoggedIn, Read, Write
from app.schemas.listings import ListingCard
from app.services import wishlist

router = APIRouter(prefix="/api/wishlist", tags=["wishlist"])


@router.get("")
def get_wishlist(session: Read, user: LoggedIn) -> list[ListingCard]:
    return wishlist.list_saved_homes(session, user.id)


@router.put("/{listing_id}")
def save_home(write_session: Write, user: LoggedIn, listing_id: ListingId) -> None:
    """PUT, because doing it twice leaves the same result as doing it once."""
    wishlist.save_home(write_session, user.id, listing_id)


@router.delete("/{listing_id}")
def remove_home(write_session: Write, user: LoggedIn, listing_id: ListingId) -> None:
    wishlist.remove_home(write_session, user.id, listing_id)
