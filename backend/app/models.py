"""Every table in the database.

Money is stored in paise (1 rupee = 100 paise) as whole numbers, because decimals
such as 0.1 + 0.2 are not exact in floating point.

Times are saved in UTC. SQLite forgets the time zone, so use as_utc() after reading one.
"""

import random
from datetime import date, datetime

from sqlalchemy import CheckConstraint, ForeignKey, Index, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

from app.clock import utc_now

UNPREDICTABLE = random.SystemRandom()


def new_id(source: random.Random = UNPREDICTABLE) -> int:
    """A random 16-digit number, for ids that visitors see in URLs.

    Counting 1, 2, 3 would show how many homes we have and let anyone walk through them all.
    JavaScript can't store whole numbers above 2**53 exactly, so we stay below that.
    """
    return source.randint(10**15, 2**53 - 1)


class Base(DeclarativeBase):
    """Every table class inherits from this, so SQLAlchemy knows which tables exist."""


class User(Base):
    """A person. The same account can travel and host."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)  # always saved in lowercase
    password_hash: Mapped[str]
    bio: Mapped[str] = mapped_column(default="")
    is_host: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(default=utc_now)


class LoginSession(Base):
    """One logged-in browser. Deleting the row logs that browser out."""

    __tablename__ = "login_sessions"

    token_hash: Mapped[str] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    expires_at: Mapped[datetime]


class ListingAmenity(Base):
    """Links listings to amenities: many homes have wifi, and one home has many amenities."""

    __tablename__ = "listing_amenities"

    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"), primary_key=True)
    amenity_id: Mapped[int] = mapped_column(ForeignKey("amenities.id"), primary_key=True)


class Amenity(Base):
    __tablename__ = "amenities"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(unique=True)  # used in URLs, for example "pool"
    label: Mapped[str]


class Listing(Base):
    """A home that guests can book."""

    __tablename__ = "listings"
    __table_args__ = (
        CheckConstraint("nightly_price > 0", name="price_is_positive"),
        CheckConstraint("cleaning_fee >= 0", name="fee_is_not_negative"),
        CheckConstraint("max_guests BETWEEN 1 AND 16", name="guests_in_range"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, default=new_id)  # /rooms/{id}
    host_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str]
    description: Mapped[str]
    property_type: Mapped[str]  # "Villa", "Flat", "Cabin"...
    room_type: Mapped[str]  # "entire_home" or "private_room"
    # Groups the sample homes: "beach", "mountains"... Hosts don't choose one.
    category: Mapped[str] = mapped_column(default="")
    city: Mapped[str]
    state: Mapped[str]
    lat: Mapped[float]
    lng: Mapped[float]
    max_guests: Mapped[int]
    bedrooms: Mapped[int]
    beds: Mapped[int]
    bathrooms: Mapped[int]
    nightly_price: Mapped[int]
    cleaning_fee: Mapped[int]
    # Kept up to date whenever a review is saved, so cards need no extra query.
    rating_sum: Mapped[int] = mapped_column(default=0)
    rating_count: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=utc_now)
    # The host can hide a home for a while. Guests then can't find or book it.
    is_listed: Mapped[bool] = mapped_column(default=True)
    # Deleting only hides a listing, so guests keep their past trips.
    deleted_at: Mapped[datetime | None]

    # lazy="raise" turns an accidental extra query into an error (the "N+1" problem).
    host: Mapped[User] = relationship(lazy="raise")
    photos: Mapped[list["ListingPhoto"]] = relationship(
        lazy="raise", order_by="ListingPhoto.position", cascade="all, delete-orphan"
    )
    amenities: Mapped[list[Amenity]] = relationship(lazy="raise", secondary="listing_amenities")


class ListingPhoto(Base):
    __tablename__ = "listing_photos"
    __table_args__ = (UniqueConstraint("listing_id", "position"),)

    id: Mapped[int] = mapped_column(primary_key=True, default=new_id)  # ?photo_id={id}
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"))
    position: Mapped[int]  # 0 is the cover photo
    url: Mapped[str]
    alt_text: Mapped[str] = mapped_column(default="")


class Booking(Base):
    """One stay. The guest sleeps from check_in up to, but not including, check_out."""

    __tablename__ = "bookings"
    __table_args__ = (
        CheckConstraint("check_out > check_in", name="at_least_one_night"),
        # julianday() turns a date into a day number, so subtracting gives the nights.
        CheckConstraint(
            "nights = julianday(check_out) - julianday(check_in)", name="nights_match_dates"
        ),
        CheckConstraint("guest_count >= 1", name="at_least_one_guest"),
        CheckConstraint(
            "total_price = nightly_price * nights + cleaning_fee + service_fee",
            name="total_adds_up",
        ),
        # The same Confirm click can never create two bookings, even if it is sent twice.
        UniqueConstraint("guest_id", "request_key"),
        Index("ix_bookings_guest", "guest_id", "check_in"),
        Index("ix_bookings_listing", "listing_id", "check_in"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"))
    guest_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    check_in: Mapped[date]
    check_out: Mapped[date]
    guest_count: Mapped[int]
    nights: Mapped[int]
    # A copy of the prices on the day of booking. Later price changes do not affect it.
    nightly_price: Mapped[int]
    cleaning_fee: Mapped[int]
    service_fee: Mapped[int]
    total_price: Mapped[int]
    request_key: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(default=utc_now)
    cancelled_at: Mapped[datetime | None]

    listing: Mapped[Listing] = relationship(lazy="raise")
    guest: Mapped[User] = relationship(lazy="raise")


class BookedNight(Base):
    """One row per booked night.

    The primary key allows each (listing, night) pair only once, so the database itself
    makes double booking impossible.
    """

    __tablename__ = "booked_nights"

    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"), primary_key=True)
    night: Mapped[date] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id"), index=True)


class Review(Base):
    """A guest's review. Each booking can have one, so only real guests can review."""

    __tablename__ = "reviews"
    __table_args__ = (
        CheckConstraint("rating BETWEEN 1 AND 5", name="rating_in_range"),
        Index("ix_reviews_listing", "listing_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id"), unique=True)
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"))
    rating: Mapped[int]
    body: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(default=utc_now)

    booking: Mapped[Booking] = relationship(lazy="raise")


class WishlistItem(Base):
    """A heart: this user saved this listing."""

    __tablename__ = "wishlist_items"

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), primary_key=True)
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(default=utc_now)


class Conversation(Base):
    """The messages between one guest and the host of one home.

    A guest has at most one conversation per home, so asking again returns the same one.
    """

    __tablename__ = "conversations"
    __table_args__ = (UniqueConstraint("listing_id", "guest_id"),)

    id: Mapped[int] = mapped_column(primary_key=True, default=new_id)  # /messages/{id}
    listing_id: Mapped[int] = mapped_column(ForeignKey("listings.id"))
    guest_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    host_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    # The id of the last message each side has seen. Newer messages from the other side are unread.
    guest_last_read_id: Mapped[int] = mapped_column(default=0)
    host_last_read_id: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(default=utc_now)

    listing: Mapped[Listing] = relationship(lazy="raise")
    guest: Mapped[User] = relationship(lazy="raise", foreign_keys=[guest_id])
    host: Mapped[User] = relationship(lazy="raise", foreign_keys=[host_id])


class Message(Base):
    """One message in a conversation. Phone numbers and emails may already be hidden in `body`."""

    __tablename__ = "messages"
    # A thread is read in order, so this index finds its messages without scanning the table.
    __table_args__ = (Index("ix_messages_conversation", "conversation_id", "id"),)

    id: Mapped[int] = mapped_column(primary_key=True)  # counts up, so a bigger id is newer
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))
    sender_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    body: Mapped[str]
    created_at: Mapped[datetime] = mapped_column(default=utc_now)
