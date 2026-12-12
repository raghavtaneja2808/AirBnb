"""What the listings API accepts and returns."""

from datetime import date
from typing import Self

from pydantic import BaseModel, Field, model_validator


class ListingSearch(BaseModel):
    """The filters in the URL, such as ?location=Goa&guests=2. All of them are optional."""

    location: str | None = None  # matches a city or a state
    category: str | None = None
    guests: int = Field(default=1, ge=1)
    check_in: date | None = None
    check_out: date | None = None
    page: int = Field(default=1, ge=1, le=1000)
    page_size: int = Field(default=20, ge=1, le=50)

    @model_validator(mode="after")
    def dates_make_sense(self) -> Self:
        if (self.check_in is None) != (self.check_out is None):
            raise ValueError("Give both check_in and check_out, or neither.")
        if self.check_in and self.check_in >= self.check_out:
            raise ValueError("check_out must be after check_in.")
        return self


class ListingCard(BaseModel):
    """What one card on the home page needs."""

    id: int
    title: str
    property_type: str
    city: str
    state: str
    nightly_price: int  # in paise
    stay_price: int | None  # total for the searched dates, None without dates
    rating: float | None  # None until the first review
    rating_count: int
    is_guest_favourite: bool
    photos: list[str]


class ListingPage(BaseModel):
    items: list[ListingCard]
    total: int
    page: int
    pages: int
