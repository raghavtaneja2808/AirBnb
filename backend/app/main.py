from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.database import engine
from app.errors import AppError
from app.models import Base
from app.routers import accounts, bookings, hosting, listings, messages, wishlist


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Runs once when the server starts: create any tables that don't exist yet."""
    Base.metadata.create_all(engine)
    yield


app = FastAPI(
    title="Stays API",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)
app.include_router(accounts.router)
app.include_router(listings.router)
app.include_router(bookings.router)
app.include_router(hosting.router)
app.include_router(wishlist.router)
app.include_router(messages.router)


@app.exception_handler(AppError)
def show_app_error(_request: Request, error: AppError) -> JSONResponse:
    body = {"error": {"code": error.code, "message": error.message}}
    return JSONResponse(body, status_code=error.status)


@app.get("/api/health")
def health() -> dict[str, str]:
    """Prove that the API is up and can reach SQLite."""
    with engine.connect() as connection:
        sqlite_version = connection.execute(text("SELECT sqlite_version()")).scalar_one()
    return {"status": "ok", "sqlite_version": sqlite_version}
