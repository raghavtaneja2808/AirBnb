from fastapi.testclient import TestClient

from app.main import app


def test_health_reaches_database():
    response = TestClient(app).get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_sqlite_has_the_wal_fix():
    """SQLite before 3.51.3 has a rare WAL bug that can corrupt the database file."""
    version = TestClient(app).get("/api/health").json()["sqlite_version"]

    assert tuple(int(part) for part in version.split(".")) >= (3, 51, 3)
