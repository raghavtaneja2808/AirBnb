"""Hearts: the homes a user saved for later."""

from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload, sessionmaker

from app.models import Listing, WishlistItem
from app.schemas.listings import ListingCard
from app.services.listings import find_free_weekends, find_listing, to_card


def list_saved_homes(session: Session, user_id: int) -> list[ListingCard]:
    """This user's saved homes as cards, newest heart first."""
    query = (
        select(Listing)
        .join(WishlistItem, WishlistItem.listing_id == Listing.id)
        .where(
            WishlistItem.user_id == user_id,
            # A home its host removed or hid stays saved, but we don't show it.
            Listing.deleted_at.is_(None),
            Listing.is_listed,
        )
        .order_by(WishlistItem.created_at.desc(), Listing.id.desc())
        # Load the photos of every home with one extra query, not one query per home.
        .options(selectinload(Listing.photos))
    )
    listings = session.scalars(query).all()

    # Like the home page: each card shows the price of that home's next free weekend.
    free_weekends = find_free_weekends(session, [listing.id for listing in listings])
    cards = []
    for listing in listings:
        friday, sunday = free_weekends[listing.id]
        cards.append(to_card(listing, friday, sunday))
    return cards


def save_home(write_session: sessionmaker[Session], user_id: int, listing_id: int) -> None:
    """Add a heart. Saving a home that is already saved changes nothing."""
    with write_session.begin() as session:
        find_listing(session, listing_id)  # 404 if the home is gone or hidden
        already_saved = session.get(WishlistItem, (user_id, listing_id))
        if already_saved is None:
            session.add(WishlistItem(user_id=user_id, listing_id=listing_id))


def remove_home(write_session: sessionmaker[Session], user_id: int, listing_id: int) -> None:
    """Take the heart away. Removing one that isn't there changes nothing."""
    with write_session.begin() as session:
        session.execute(
            delete(WishlistItem).where(
                WishlistItem.user_id == user_id, WishlistItem.listing_id == listing_id
            )
        )
