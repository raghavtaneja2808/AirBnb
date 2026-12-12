from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

INDIA = ZoneInfo("Asia/Kolkata")


def today() -> date:
    """Today's date in India, where all our homes are. The server's own clock runs on UTC."""
    return datetime.now(INDIA).date()


def utc_now() -> datetime:
    return datetime.now(UTC)


def as_utc(saved: datetime) -> datetime:
    """SQLite forgets time zones. We only save UTC times, so we can put UTC back after reading."""
    return saved.replace(tzinfo=UTC)
