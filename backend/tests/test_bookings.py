from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
from datetime import timedelta
from threading import Barrier
from uuid import uuid4

import pytest
from sqlalchemy import func, select, text
from sqlalchemy.exc import IntegrityError

from app.clock import today
from app.errors import AppError
from app.models import BookedNight, Booking, Listing
from app.schemas.bookings import BookingRequest
from app.services.bookings import cancel_booking, create_booking, insert_booking
from app.services.pricing import calculate_price


def stay(home: Listing, start: int, end: int, **changes) -> BookingRequest:
    """A valid request from `start` to `end` days after today."""
    price = calculate_price(home.nightly_price, home.cleaning_fee, end - start)
    request = BookingRequest(
        listing_id=home.id,
        check_in=today() + timedelta(days=start),
        check_out=today() + timedelta(days=end),
        guest_count=2,
        expected_total=price.total_price,
        request_key=str(uuid4()),
    )
    return request.model_copy(update=changes)


def count(write_session, model) -> int:
    with write_session() as session:
        return session.scalar(select(func.count()).select_from(model))


def assert_refused(code: str, write_session, guest_id: int, request: BookingRequest) -> None:
    with pytest.raises(AppError) as refused:
        create_booking(write_session, guest_id, request)
    assert refused.value.code == code


def test_only_one_of_twenty_guests_gets_the_same_dates(write_session, home):
    start_together = Barrier(20)

    def try_to_book(guest_id: int) -> str:
        start_together.wait()
        try:
            create_booking(write_session, guest_id, stay(home, 10, 13))
            return "booked"
        except AppError as error:
            return error.code

    with ThreadPoolExecutor(max_workers=20) as pool:
        results = list(pool.map(try_to_book, range(2, 22)))

    assert results.count("booked") == 1
    assert results.count("dates_unavailable") == 19
    assert count(write_session, Booking) == 1
    assert count(write_session, BookedNight) == 3


@pytest.mark.parametrize(("start", "end"), [(10, 15), (8, 11), (14, 17), (11, 12), (8, 17)])
def test_overlapping_stays_are_refused(write_session, home, start, end):
    create_booking(write_session, 2, stay(home, 10, 15))

    assert_refused("dates_unavailable", write_session, 3, stay(home, start, end))


def test_a_guest_can_arrive_the_day_another_leaves(write_session, home):
    create_booking(write_session, 2, stay(home, 10, 13))
    create_booking(write_session, 3, stay(home, 13, 15))
    create_booking(write_session, 4, stay(home, 8, 10))

    assert count(write_session, Booking) == 3


def test_cancelling_frees_the_dates(write_session, home):
    booking = create_booking(write_session, 2, stay(home, 10, 13))
    cancel_booking(write_session, 2, booking.id)

    create_booking(write_session, 3, stay(home, 10, 13))


def test_another_guest_cannot_cancel_my_booking(write_session, home):
    booking = create_booking(write_session, 2, stay(home, 10, 13))

    with pytest.raises(AppError) as refused:
        cancel_booking(write_session, 3, booking.id)
    assert refused.value.code == "booking_not_found"


def test_a_stay_that_has_started_cannot_be_cancelled(write_session, home):
    booking = create_booking(write_session, 2, stay(home, 0, 2))

    with pytest.raises(AppError) as refused:
        cancel_booking(write_session, 2, booking.id)
    assert refused.value.code == "stay_started"


def test_a_repeat_after_midnight_still_returns_the_booking(write_session, home, monkeypatch):
    request = stay(home, 0, 2)
    first = create_booking(write_session, 2, request)
    tomorrow = today() + timedelta(days=1)
    monkeypatch.setattr("app.services.bookings.today", lambda: tomorrow)

    assert create_booking(write_session, 2, request).id == first.id


def test_sending_the_same_request_twice_books_once(write_session, home):
    request = stay(home, 10, 13)

    first = create_booking(write_session, 2, request)
    second = create_booking(write_session, 2, request)

    assert first.id == second.id
    assert count(write_session, Booking) == 1


def test_a_used_request_key_does_not_work_for_other_dates_or_after_cancelling(write_session, home):
    request = stay(home, 10, 13)
    booking = create_booking(write_session, 2, request)
    other_dates = stay(home, 20, 23, request_key=request.request_key)
    assert_refused("request_key_used", write_session, 2, other_dates)

    cancel_booking(write_session, 2, booking.id)
    assert_refused("request_key_used", write_session, 2, request)


def test_invalid_requests_are_refused_and_save_nothing(write_session, home):
    assert_refused("invalid_dates", write_session, 2, stay(home, -1, 2))
    assert_refused("invalid_dates", write_session, 2, stay(home, 10, 10))
    assert_refused("invalid_dates", write_session, 2, stay(home, 10, 41))
    assert_refused("invalid_dates", write_session, 2, stay(home, 366, 368))
    assert_refused("too_many_guests", write_session, 2, stay(home, 10, 13, guest_count=5))
    assert_refused("price_changed", write_session, 2, stay(home, 10, 13, expected_total=1))
    assert_refused("own_listing", write_session, 1, stay(home, 10, 13))
    assert_refused("listing_not_found", write_session, 2, stay(home, 10, 13, listing_id=999))

    assert count(write_session, Booking) == 0


def test_the_database_itself_refuses_a_double_booking(write_session, home):
    """Skip all our checks and insert a clashing booking directly."""
    create_booking(write_session, 2, stay(home, 10, 13))
    request = stay(home, 11, 14)
    price = calculate_price(home.nightly_price, home.cleaning_fee, 3)
    clash = Booking(
        listing_id=home.id,
        guest_id=3,
        check_in=request.check_in,
        check_out=request.check_out,
        guest_count=2,
        request_key="clash",
        **asdict(price),
    )

    with pytest.raises(IntegrityError, match="booked_nights"), write_session.begin() as session:
        insert_booking(session, clash)
    assert count(write_session, Booking) == 1


def test_price_worked_out_by_hand():
    """3 nights at 3,333 rupees = 9,999. The 14% fee is 1,399.86, rounded to 1,400."""
    price = calculate_price(nightly_price=333_300, cleaning_fee=50_000, nights=3)

    assert price.service_fee == 140_000
    assert price.total_price == 1_189_900


def test_foreign_keys_are_enforced(write_session):
    with write_session() as session:
        assert session.scalar(text("PRAGMA foreign_keys")) == 1
