"""What the listings API accepts and returns."""

from datetime import date, datetime
from typing import Literal, Self

from pydantic import BaseModel, Field, model_validator

from app.schemas.hosting import PropertyType

# SQLite can't compare a number above this, so larger prices are refused before they get there.
MAX_PAISE = 2**63 - 1


class ListingSearch(BaseModel):
    """The filters in the URL, such as ?location=Goa&guests=2. All of them are optional."""

    location: str | None = None  # matches a city or a state
    category: str | None = None
    guests: int = Field(default=1, ge=1, le=100)
    check_in: date | None = None
    check_out: date | None = None
    page: int = Field(default=1, ge=1, le=1000)
    page_size: int = Field(default=20, ge=1, le=50)
    # The filters in the Filters pop-up. Prices are per night, in paise.
    min_price: int | None = Field(default=None, ge=0, le=MAX_PAISE)
    max_price: int | None = Field(default=None, ge=0, le=MAX_PAISE)
    room_type: Literal["entire_home", "private_room"] | None = None
    # Can be repeated: ?property_type=Villa&property_type=Cabin. Any one of them is enough.
    property_type: list[PropertyType] = Field(default=[], max_length=20)
    # Can be repeated: ?amenities=wifi&amenities=pool. The home must have all of them.
    amenities: list[str] = Field(default=[], max_length=20)

    # Runs after each field has been checked on its own.
    @model_validator(mode="after")
    def prices_make_sense(self) -> Self:
        if self.min_price is not None and self.max_price is not None:
            if self.min_price > self.max_price:
                raise ValueError("max_price can't be less than min_price.")
        return self

    @model_validator(mode="after")
    def dates_make_sense(self) -> Self:
        if self.check_in is None and self.check_out is None:
            return self
        if self.check_in is None or self.check_out is None:
            raise ValueError("Give both check_in and check_out, or neither.")
        if self.check_in >= self.check_out:
            raise ValueError("check_out must be after check_in.")
        return self


class PhotoInfo(BaseModel):
    id: int  # a link to the home can say which photo to show first
    url: str


class ListingSummary(BaseModel):
    """What both a card and the full page show."""

    id: int
    title: str
    property_type: str
    city: str
    state: str
    nightly_price: int  # in paise
    rating: float | None  # None until the first review
    rating_count: int
    is_guest_favourite: bool
    photos: list[PhotoInfo]


class ListingCard(ListingSummary):
    # The searched dates. Without a search, the next free weekend, or None if all are taken.
    check_in: date | None
    check_out: date | None
    stay_price: int | None  # the total for those dates


class ListingPage(BaseModel):
    items: list[ListingCard]
    total: int
    page: int
    pages: int


class AmenityInfo(BaseModel):
    slug: str
    label: str


class HostInfo(BaseModel):
    """The host, with totals over all of their homes."""

    id: int
    name: str
    bio: str
    joined_at: datetime
    rating: float | None
    rating_count: int
    is_superhost: bool


class ListingDetail(ListingSummary):
    """Everything on the page of one home, except reviews and booked nights."""

    description: str
    room_type: str
    lat: float
    lng: float
    max_guests: int
    bedrooms: int
    beds: int
    bathrooms: int
    star_counts: list[int]  # how many 1, 2, 3, 4 and 5 star reviews, in that order
    amenities: list[AmenityInfo]
    host: HostInfo


class ReviewInfo(BaseModel):
    id: int
    guest_name: str
    guest_joined_at: datetime
    rating: int
    body: str
    created_at: datetime


class ReviewPage(BaseModel):
    items: list[ReviewInfo]
    total: int
    page: int
    pages: int
