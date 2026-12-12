from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:
    """Concrete repository for Event persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_code(self, event_code: str) -> Event | None:
        stmt = select(Event).where(Event.event_code == event_code)
        return self._db.execute(stmt).scalar_one_or_none()

    def create(self, event: Event) -> Event:
        self._db.add(event)
        self._db.flush()
        self._db.refresh(event)
        return event
