"""What the bookings API accepts and returns. Prices are in paise."""

from datetime import date, datetime

from pydantic import BaseModel, Field


class BookingRequest(BaseModel):
    listing_id: int = Field(ge=1, le=2**63 - 1)
    check_in: date
    check_out: date
    guest_count: int = Field(ge=1, le=16)
    expected_total: int  # the total the guest saw on screen
    request_key: str = Field(min_length=8, max_length=64)  # made once per checkout, see Booking


class Trip(BaseModel):
    """A booking, as the guest sees it."""

    id: int
    listing_id: int
    listing_title: str
    property_type: str
    city: str
    state: str
    photo: str
    # The exact place. The public page of a home only shows the area.
    lat: float
    lng: float
    host_name: str
    check_in: date
    check_out: date
    guest_count: int
    nights: int
    nightly_price: int
    cleaning_fee: int
    service_fee: int
    total_price: int
    booked_at: datetime
    is_cancelled: bool
    is_listed: bool  # false when the host hid or removed the home, so we don't link to it
