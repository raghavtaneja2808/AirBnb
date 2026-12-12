from dataclasses import dataclass

SERVICE_FEE_PERCENT = 14


@dataclass(frozen=True)
class Price:
    nights: int
    nightly_price: int
    cleaning_fee: int
    service_fee: int
    total_price: int


def calculate_price(nightly_price: int, cleaning_fee: int, nights: int) -> Price:
    """Work out what a stay costs, in paise."""
    subtotal = nightly_price * nights
    # Rounded to a whole rupee (100 paise), so the lines on screen add up exactly.
    # Adding half of 10,000 before the whole-number division rounds to the nearest rupee.
    service_fee = (subtotal * SERVICE_FEE_PERCENT + 5_000) // 10_000 * 100
    return Price(
        nights=nights,
        nightly_price=nightly_price,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_price=subtotal + cleaning_fee + service_fee,
    )
