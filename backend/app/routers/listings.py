from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import read_session
from app.schemas.listings import ListingPage, ListingSearch
from app.services.listings import list_listings

router = APIRouter(prefix="/api/listings", tags=["listings"])


@router.get("")
def get_listings(
    session: Annotated[Session, Depends(read_session)],
    search: Annotated[ListingSearch, Query()],
) -> ListingPage:
    return list_listings(session, search)
