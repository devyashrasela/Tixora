from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:
    """Concrete repository for Event persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, event: Event) -> Event:
        self._db.add(event)
        self._db.flush()
        self._db.refresh(event)
        return event
