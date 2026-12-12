"""The rules for creating and cancelling a booking, and the guest's trips."""

from datetime import date, timedelta

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload, sessionmaker

from app.clock import as_utc, today, utc_now
from app.errors import AppError
from app.models import BookedNight, Booking, Listing
from app.schemas.bookings import BookingRequest, Trip
from app.services.listings import find_listing
from app.services.pricing import Price, calculate_price

MAX_NIGHTS = 30
MAX_DAYS_AHEAD = 365


def nights_between(check_in: date, check_out: date) -> list[date]:
    """20 to 23 December gives the nights of the 20th, 21st and 22nd."""
    nights = []
    night = check_in
    while night < check_out:
        nights.append(night)
        night += timedelta(days=1)
    return nights


def check_stay_dates(check_in: date, check_out: date) -> None:
    if check_in < today():
        raise AppError(422, "invalid_dates", "Check-in can't be in the past.")
    if check_in > today() + timedelta(days=MAX_DAYS_AHEAD):
        raise AppError(422, "invalid_dates", "You can book up to a year ahead.")
    nights = (check_out - check_in).days
    if nights < 1 or nights > MAX_NIGHTS:
        raise AppError(422, "invalid_dates", f"Stays can be 1 to {MAX_NIGHTS} nights.")


def quote_stay(session: Session, listing: Listing, check_in: date, check_out: date) -> Price:
    """The price of a stay, or an error if it can't be booked. Checkout uses the same checks."""
    check_stay_dates(check_in, check_out)
    nights = nights_between(check_in, check_out)

    query = select(BookedNight.night).where(
        BookedNight.listing_id == listing.id, BookedNight.night.in_(nights)
    )
    booked_night = session.scalar(query.limit(1))  # one is enough to refuse the stay
    if booked_night:
        raise dates_unavailable()

    return calculate_price(listing.nightly_price, listing.cleaning_fee, len(nights))


def insert_booking(session: Session, booking: Booking) -> None:
    """Save a booking and block its nights. The seed script uses this too."""
    session.add(booking)
    session.flush()  # sends the INSERT now, so that booking.id exists
    for night in nights_between(booking.check_in, booking.check_out):
        session.add(BookedNight(listing_id=booking.listing_id, night=night, booking_id=booking.id))
    session.flush()


def create_booking(
    write_session: sessionmaker[Session], guest_id: int, request: BookingRequest
) -> Booking:
    try:
        # begin() starts the transaction. Leaving the block saves it; an error undoes it.
        with write_session.begin() as session:
            return _check_and_save(session, guest_id, request)
    except IntegrityError as error:
        # Safety net: the primary key refused a night that is already booked.
        if "booked_nights" in str(error.orig):
            raise dates_unavailable() from error
        raise


def _check_and_save(session: Session, guest_id: int, request: BookingRequest) -> Booking:
    # 1. Is this a repeat of a request we already handled?
    query = select(Booking).where(
        Booking.guest_id == guest_id, Booking.request_key == request.request_key
    )
    earlier = session.scalar(query)
    if earlier:
        return _answer_repeat(earlier, request)

    # 2. Can this guest book this home?
    listing = find_listing(session, request.listing_id)
    if listing.host_id == guest_id:
        raise AppError(403, "own_listing", "You can't book your own home.")
    if request.guest_count < 1 or request.guest_count > listing.max_guests:
        raise AppError(422, "too_many_guests", f"This home sleeps {listing.max_guests}.")

    # 3. Are the dates allowed and all the nights free?
    price = quote_stay(session, listing, request.check_in, request.check_out)

    # 4. Does the price match what the guest saw?
    if price.total_price != request.expected_total:
        raise AppError(409, "price_changed", "The price changed. Please review the new total.")

    # 5. Save it.
    booking = Booking(
        listing_id=listing.id,
        guest_id=guest_id,
        check_in=request.check_in,
        check_out=request.check_out,
        guest_count=request.guest_count,
        request_key=request.request_key,
        nights=price.nights,
        nightly_price=price.nightly_price,
        cleaning_fee=price.cleaning_fee,
        service_fee=price.service_fee,
        total_price=price.total_price,
    )
    insert_booking(session, booking)
    return booking


def _answer_repeat(earlier: Booking, request: BookingRequest) -> Booking:
    same_stay = (
        earlier.listing_id == request.listing_id
        and earlier.check_in == request.check_in
        and earlier.check_out == request.check_out
        and earlier.guest_count == request.guest_count
    )
    if not same_stay or earlier.cancelled_at:
        raise AppError(409, "request_key_used", "Please start the booking again.")
    return earlier


def cancel_booking(write_session: sessionmaker[Session], guest_id: int, booking_id: int) -> Booking:
    with write_session.begin() as session:
        booking = session.get(Booking, booking_id)
        if booking is None or booking.guest_id != guest_id:
            raise booking_not_found()
        if booking.cancelled_at:
            return booking
        if booking.check_in <= today():
            raise AppError(409, "stay_started", "You can't cancel a stay that has started.")
        booking.cancelled_at = utc_now()
        # Free the nights so that someone else can book them.
        session.execute(delete(BookedNight).where(BookedNight.booking_id == booking.id))
        return booking


def trips_query(guest_id: int):
    """This guest's bookings, with everything a trip shows loaded at once."""
    return (
        select(Booking)
        .where(Booking.guest_id == guest_id)
        .order_by(Booking.check_in, Booking.id)
        .options(
            joinedload(Booking.listing).joinedload(Listing.host),
            joinedload(Booking.listing).selectinload(Listing.photos),
        )
    )


def list_trips(session: Session, guest_id: int) -> list[Trip]:
    return [to_trip(booking) for booking in session.scalars(trips_query(guest_id))]


def get_trip(session: Session, guest_id: int, booking_id: int) -> Trip:
    """Other people's bookings also answer 404, so nobody can find out which ids exist."""
    booking = session.scalar(trips_query(guest_id).where(Booking.id == booking_id))
    if booking is None:
        raise booking_not_found()
    return to_trip(booking)


def to_trip(booking: Booking) -> Trip:
    listing = booking.listing
    return Trip(
        id=booking.id,
        listing_id=listing.id,
        listing_title=listing.title,
        property_type=listing.property_type,
        city=listing.city,
        state=listing.state,
        photo=listing.photos[0].url,
        lat=listing.lat,
        lng=listing.lng,
        host_name=listing.host.name.split()[0],
        check_in=booking.check_in,
        check_out=booking.check_out,
        guest_count=booking.guest_count,
        nights=booking.nights,
        nightly_price=booking.nightly_price,
        cleaning_fee=booking.cleaning_fee,
        service_fee=booking.service_fee,
        total_price=booking.total_price,
        booked_at=as_utc(booking.created_at),
        is_cancelled=booking.cancelled_at is not None,
        is_listed=listing.is_listed and listing.deleted_at is None,
    )


def booking_not_found() -> AppError:
    return AppError(404, "booking_not_found", "We couldn't find that booking.")


def dates_unavailable() -> AppError:
    return AppError(409, "dates_unavailable", "Those dates are already booked.")
