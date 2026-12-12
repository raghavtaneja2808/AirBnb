"""Connects SQLAlchemy to the SQLite file."""

from collections.abc import Iterator

from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings


def make_engine(database_url: str) -> Engine:
    engine = create_engine(database_url, echo=settings.log_sql)

    @event.listens_for(engine, "connect")
    def set_up_connection(connection, _record) -> None:
        # Python's sqlite3 driver normally decides when to send BEGIN. We switch that off
        # and send it ourselves below, so we can choose the kind of transaction.
        connection.isolation_level = None
        connection.execute("PRAGMA foreign_keys = ON")  # SQLite ignores them by default
        connection.execute("PRAGMA journal_mode = WAL")  # reading works while someone writes
        connection.execute("PRAGMA busy_timeout = 5000")  # wait up to 5 s for another writer

    @event.listens_for(engine, "begin")
    def begin_transaction(connection) -> None:
        mode = connection.get_execution_options().get("begin_mode", "DEFERRED")
        connection.exec_driver_sql(f"BEGIN {mode}")

    return engine


engine = make_engine(settings.database_url)

# For reading. Many requests can read at the same time.
ReadSession = sessionmaker(engine)


def make_write_session(engine: Engine) -> sessionmaker[Session]:
    """For writing. BEGIN IMMEDIATE takes SQLite's single write lock at the start, so nobody
    can change the data between our check ("are these nights free?") and our insert.
    """
    return sessionmaker(
        engine.execution_options(begin_mode="IMMEDIATE"),
        expire_on_commit=False,  # keep objects readable after the transaction ends
    )


WriteSession = make_write_session(engine)


def read_session() -> Iterator[Session]:
    """FastAPI dependency: one read session per request."""
    with ReadSession() as session:
        yield session
