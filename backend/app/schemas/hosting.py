"""What the hosting API accepts and returns. Prices are in paise."""

from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

# The same list is in frontend/src/lib/property-types.ts.
PropertyType = Literal[
    "House",
    "Flat",
    "Villa",
    "Cabin",
    "Cottage",
    "Chalet",
    "Loft",
    "Resort",
    "Haveli",
    "Treehouse",
    "Farm stay",
    "Houseboat",
]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
LongText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
PhotoUrl = Annotated[str, StringConstraints(pattern=r"^https://\S+$", max_length=2000)]


class HomeForm(BaseModel):
    """Everything a host fills in about a home. Adding and editing a home both send all of it."""

    property_type: PropertyType
    room_type: Literal["entire_home", "private_room"]
    city: ShortText
    state: ShortText
    # These limits are a box around India.
    lat: float = Field(ge=6, le=38)
    lng: float = Field(ge=68, le=98)
    max_guests: int = Field(ge=1, le=16)
    bedrooms: int = Field(ge=1, le=20)
    beds: int = Field(ge=1, le=20)
    bathrooms: int = Field(ge=1, le=20)
    amenities: list[str]  # slugs, such as "wifi"
    photos: list[PhotoUrl] = Field(min_length=1, max_length=20)  # the first one is the cover
    title: ShortText
    description: LongText
    # 100 rupees to 10 lakh rupees. A multiple of 100 paise is a whole number of rupees.
    nightly_price: int = Field(ge=10_000, le=100_000_000, multiple_of=100)
    cleaning_fee: int = Field(ge=0, le=10_000_000, multiple_of=100)
    is_listed: bool = True


class HostHome(HomeForm):
    """One of the host's homes, ready to edit."""

    id: int


class HostListing(BaseModel):
    """One row on the host's "Your listings" page."""

    id: int
    title: str
    property_type: str
    city: str
    state: str
    photo: str
    is_listed: bool


class Reservation(BaseModel):
    """A booking, as the host sees it."""

    id: int
    listing_title: str
    photo: str
    guest_name: str
    guest_count: int
    check_in: date
    check_out: date
    nights: int
    payout: int  # what the host earns: the total without our service fee
    booked_at: datetime
    is_cancelled: bool
