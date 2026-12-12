"""The JSON that the listings API returns."""

from pydantic import BaseModel


class ListingCard(BaseModel):
    """What one card on the home page needs."""

    id: int
    title: str
    property_type: str
    city: str
    state: str
    nightly_price: int  # in paise
    rating: float | None  # None until the first review
    rating_count: int
    is_guest_favourite: bool
    photos: list[str]


class ListingPage(BaseModel):
    items: list[ListingCard]
    total: int
    page: int
    pages: int
