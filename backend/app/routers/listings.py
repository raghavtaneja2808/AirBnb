from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import read_session
from app.schemas.listings import ListingPage
from app.services.listings import list_listings

router = APIRouter(prefix="/api/listings", tags=["listings"])


@router.get("")
def get_listings(
    session: Annotated[Session, Depends(read_session)],
    city: str | None = None,
    category: str | None = None,
    page: Annotated[int, Query(ge=1, le=1000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 20,
) -> ListingPage:
    return list_listings(session, city, category, page, page_size)
