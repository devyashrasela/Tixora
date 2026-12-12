from collections.abc import Generator

from sqlalchemy.orm import Session


def get_db() -> Generator[Session | None, None, None]:
    """Yield a SQLAlchemy database session."""
    yield None
