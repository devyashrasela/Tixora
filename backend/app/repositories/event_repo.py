from datetime import datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.event import Event, EventCategory


class EventRepository:
    """Concrete repository for Event persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, event_id: UUID) -> Event | None:
        stmt = select(Event).where(Event.id == event_id)
        return self._db.execute(stmt).scalar_one_or_none()

    def get_by_code(self, event_code: str) -> Event | None:
        stmt = select(Event).where(Event.event_code == event_code)
        return self._db.execute(stmt).scalar_one_or_none()

    def list_upcoming(self, now: datetime) -> list[Event]:
        stmt = select(Event).where(Event.starts_at > now).order_by(Event.starts_at.asc())
        return list(self._db.execute(stmt).scalars().all())

    def search(
        self,
        *,
        now: datetime,
        q: str | None = None,
        venue: str | None = None,
        category: EventCategory | None = None,
    ) -> list[Event]:
        stmt = select(Event).where(Event.starts_at > now)
        if q is not None and q.strip():
            stmt = stmt.where(Event.name.ilike(f"%{q.strip()}%"))
        if venue is not None and venue.strip():
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category is not None:
            stmt = stmt.where(Event.category == category)
        stmt = stmt.order_by(Event.starts_at.asc())
        return list(self._db.execute(stmt).scalars().all())

    def create(self, event: Event) -> Event:
        self._db.add(event)
        self._db.flush()
        self._db.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self._db.delete(event)
        self._db.flush()
