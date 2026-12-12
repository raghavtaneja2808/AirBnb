"""Adding, editing and removing homes, and the bookings a host receives.

Every function gets the host's id and only touches homes of that host.
"""

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload, selectinload, sessionmaker

from app.clock import as_utc, today, utc_now
from app.errors import AppError
from app.models import Amenity, Booking, Listing, ListingPhoto, User
from app.schemas.hosting import HomeForm, HostHome, HostListing, Reservation


def list_homes(session: Session, host_id: int) -> list[HostListing]:
    query = (
        select(Listing)
        .where(Listing.host_id == host_id, Listing.deleted_at.is_(None))
        .order_by(Listing.created_at.desc())  # newest first
        .options(selectinload(Listing.photos))
    )
    homes = []
    for listing in session.scalars(query):
        home = HostListing(
            id=listing.id,
            title=listing.title,
            property_type=listing.property_type,
            city=listing.city,
            state=listing.state,
            photo=listing.photos[0].url,
            is_listed=listing.is_listed,
        )
        homes.append(home)
    return homes


def find_own_home(session: Session, host_id: int, listing_id: int) -> Listing:
    """Other people's homes also answer 404, so nobody can find out which ids exist."""
    listing = session.get(
        Listing,
        listing_id,
        options=[selectinload(Listing.photos), selectinload(Listing.amenities)],
    )
    if listing is None or listing.host_id != host_id or listing.deleted_at:
        raise AppError(404, "listing_not_found", "We couldn't find that home.")
    return listing


def get_home(session: Session, host_id: int, listing_id: int) -> HostHome:
    listing = find_own_home(session, host_id, listing_id)
    return HostHome(
        id=listing.id,
        property_type=listing.property_type,
        room_type=listing.room_type,
        city=listing.city,
        state=listing.state,
        lat=listing.lat,
        lng=listing.lng,
        max_guests=listing.max_guests,
        bedrooms=listing.bedrooms,
        beds=listing.beds,
        bathrooms=listing.bathrooms,
        amenities=[amenity.slug for amenity in listing.amenities],
        photos=[photo.url for photo in listing.photos],
        title=listing.title,
        description=listing.description,
        nightly_price=listing.nightly_price,
        cleaning_fee=listing.cleaning_fee,
        is_listed=listing.is_listed,
    )


def add_home(write_session: sessionmaker[Session], host_id: int, form: HomeForm) -> int:
    """Save a new home and return its id. The first home turns a guest into a host."""
    with write_session.begin() as session:
        listing = Listing(host_id=host_id)
        fill_in(session, listing, form)
        session.add(listing)
        session.get(User, host_id).is_host = True
    return listing.id


def edit_home(
    write_session: sessionmaker[Session], host_id: int, listing_id: int, form: HomeForm
) -> None:
    with write_session.begin() as session:
        listing = find_own_home(session, host_id, listing_id)
        fill_in(session, listing, form)


def fill_in(session: Session, listing: Listing, form: HomeForm) -> None:
    """Copy the host's form to the database row."""
    listing.property_type = form.property_type
    listing.room_type = form.room_type
    listing.city = form.city
    listing.state = form.state
    listing.lat = form.lat
    listing.lng = form.lng
    listing.max_guests = form.max_guests
    listing.bedrooms = form.bedrooms
    listing.beds = form.beds
    listing.bathrooms = form.bathrooms
    listing.title = form.title
    listing.description = form.description
    listing.nightly_price = form.nightly_price
    listing.cleaning_fee = form.cleaning_fee
    listing.is_listed = form.is_listed

    query = select(Amenity).where(Amenity.slug.in_(form.amenities))
    listing.amenities = list(session.scalars(query))

    # Photo ids appear in links, so leave the photos alone when they didn't change.
    if [photo.url for photo in listing.photos] != form.photos:
        listing.photos = []
        session.flush()  # delete the old ones first, because two photos can't share a position
        for position, url in enumerate(form.photos):
            listing.photos.append(ListingPhoto(position=position, url=url))


def remove_home(write_session: sessionmaker[Session], host_id: int, listing_id: int) -> None:
    with write_session.begin() as session:
        listing = find_own_home(session, host_id, listing_id)
        query = select(Booking.id).where(
            Booking.listing_id == listing.id,
            Booking.cancelled_at.is_(None),
            Booking.check_out > today(),
        )
        if session.scalar(query.limit(1)):
            raise AppError(
                409,
                "has_bookings",
                "Guests have booked this home. Unlist it now, and remove it after their stays.",
            )
        listing.deleted_at = utc_now()


def list_reservations(session: Session, host_id: int) -> list[Reservation]:
    """Every booking of this host's homes, the earliest stay first."""
    query = (
        select(Booking)
        .join(Booking.listing)
        .where(Listing.host_id == host_id)
        .order_by(Booking.check_in, Booking.id)
        .options(
            joinedload(Booking.guest),
            joinedload(Booking.listing).selectinload(Listing.photos),
        )
    )
    reservations = []
    for booking in session.scalars(query):
        reservation = Reservation(
            id=booking.id,
            listing_title=booking.listing.title,
            photo=booking.listing.photos[0].url,
            guest_name=booking.guest.name,
            guest_count=booking.guest_count,
            check_in=booking.check_in,
            check_out=booking.check_out,
            nights=booking.nights,
            payout=booking.total_price - booking.service_fee,
            booked_at=as_utc(booking.created_at),
            is_cancelled=booking.cancelled_at is not None,
        )
        reservations.append(reservation)
    return reservations
