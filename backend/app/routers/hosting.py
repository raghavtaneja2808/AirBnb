"""Everything under "Switch to hosting". Every route needs a logged-in user."""

from fastapi import APIRouter

from app.dependencies import ListingId, LoggedIn, Read, Write
from app.schemas.hosting import HomeForm, HostHome, HostListing, Reservation
from app.services import hosting

router = APIRouter(prefix="/api/host", tags=["hosting"])


@router.get("/listings")
def get_homes(session: Read, user: LoggedIn) -> list[HostListing]:
    return hosting.list_homes(session, user.id)


@router.post("/listings", status_code=201)
def add_home(write_session: Write, user: LoggedIn, form: HomeForm) -> dict[str, int]:
    return {"id": hosting.add_home(write_session, user.id, form)}


@router.get("/listings/{listing_id}")
def get_home(session: Read, user: LoggedIn, listing_id: ListingId) -> HostHome:
    return hosting.get_home(session, user.id, listing_id)


@router.put("/listings/{listing_id}")
def edit_home(write_session: Write, user: LoggedIn, listing_id: ListingId, form: HomeForm) -> None:
    hosting.edit_home(write_session, user.id, listing_id, form)


@router.delete("/listings/{listing_id}")
def remove_home(write_session: Write, user: LoggedIn, listing_id: ListingId) -> None:
    hosting.remove_home(write_session, user.id, listing_id)


@router.get("/reservations")
def get_reservations(session: Read, user: LoggedIn) -> list[Reservation]:
    return hosting.list_reservations(session, user.id)
