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
    # The fee is a whole number of rupees, so the lines on screen add up exactly.
    # Divide by 100 for the percentage and by 100 again to turn paise into rupees.
    # Adding half of 10,000 first rounds to the nearest rupee instead of always down.
    fee_in_rupees = (subtotal * SERVICE_FEE_PERCENT + 5_000) // 10_000
    service_fee = fee_in_rupees * 100
    return Price(
        nights=nights,
        nightly_price=nightly_price,
        cleaning_fee=cleaning_fee,
        service_fee=service_fee,
        total_price=subtotal + cleaning_fee + service_fee,
    )
