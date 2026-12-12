from fastapi import FastAPI
from sqlalchemy import text

from app.database import engine

app = FastAPI(
    title="Stays API",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)


@app.get("/api/health")
def health() -> dict[str, str]:
    """Prove that the API is up and can reach SQLite."""
    with engine.connect() as connection:
        sqlite_version = connection.execute(text("SELECT sqlite_version()")).scalar_one()
    return {"status": "ok", "sqlite_version": sqlite_version}
