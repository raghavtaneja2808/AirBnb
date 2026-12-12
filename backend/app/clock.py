from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo

INDIA = ZoneInfo("Asia/Kolkata")


def today() -> date:
    """Today's date in India, where all our homes are. The server's own clock runs on UTC."""
    return datetime.now(INDIA).date()


def utc_now() -> datetime:
    return datetime.now(UTC)
