"""Booking a home, and the guest's own trips."""

from fastapi import APIRouter

from app.dependencies import BookingId, LoggedIn, Read, Write
from app.schemas.bookings import BookingRequest, Trip
from app.services import bookings

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.post("", status_code=201)
def create_booking(write_session: Write, user: LoggedIn, request: BookingRequest) -> dict[str, int]:
    """The guest is always the logged-in user. The request can't name someone else."""
    booking = bookings.create_booking(write_session, user.id, request)
    return {"id": booking.id}


@router.get("")
def get_trips(session: Read, user: LoggedIn) -> list[Trip]:
    return bookings.list_trips(session, user.id)


@router.get("/{booking_id}")
def get_trip(session: Read, user: LoggedIn, booking_id: BookingId) -> Trip:
    return bookings.get_trip(session, user.id, booking_id)


@router.post("/{booking_id}/cancel")
def cancel_booking(write_session: Write, user: LoggedIn, booking_id: BookingId) -> None:
    bookings.cancel_booking(write_session, user.id, booking_id)
