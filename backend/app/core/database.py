from collections.abc import Generator

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings


def build_engine(database_url: str, *, pool_size: int = 5, max_overflow: int = 10) -> Engine:
    """Create a SQLAlchemy engine configured for PostgreSQL/Neon."""
    return create_engine(
        database_url,
        pool_pre_ping=True,
        pool_recycle=300,
        pool_size=pool_size,
        max_overflow=max_overflow,
        connect_args={"connect_timeout": 15},
    )


_settings = get_settings()
engine: Engine | None = (
    build_engine(_settings.database_url) if _settings.database_url else None
)
SessionLocal = (
    sessionmaker(bind=engine, autoflush=False, autocommit=False)
    if engine is not None
    else None
)


def get_db() -> Generator[Session, None, None]:
    """Yield a SQLAlchemy database session."""
    if SessionLocal is None:
        raise RuntimeError("DATABASE_URL is not configured.")
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
