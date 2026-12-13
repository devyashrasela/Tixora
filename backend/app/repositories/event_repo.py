from datetime import datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.event import MAX_POSTGRES_INTEGER, Event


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
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        stmt = select(Event).where(Event.starts_at > now)
        if q is not None and q.strip():
            stmt = stmt.where(Event.name.ilike(f"%{q.strip()}%"))
        if venue is not None and venue.strip():
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category is not None:
            stmt = stmt.where(func.lower(Event.category) == category.strip().lower())
        if date_from is not None:
            stmt = stmt.where(Event.starts_at >= date_from)
        if date_to is not None:
            stmt = stmt.where(Event.starts_at <= date_to)
        if min_price is not None:
            stmt = stmt.where(Event.ticket_price >= min_price)
        if max_price is not None:
            stmt = stmt.where(Event.ticket_price <= max_price)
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

    def add_seats(self, event_id: UUID, seats: int, now: datetime) -> Event | None:
        stmt = (
            update(Event)
            .where(
                Event.id == event_id,
                Event.seats_available <= MAX_POSTGRES_INTEGER - seats,
            )
            .values(seats_available=Event.seats_available + seats, updated_at=now)
            .returning(Event)
        )
        event = self._db.execute(stmt).scalar_one_or_none()
        if event is not None:
            self._db.refresh(event)
        return event

    def decrement_seats_atomically(self, event_id: UUID, tickets: int) -> int | None:
        stmt = (
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
            .returning(Event.seats_available)
        )
        return self._db.execute(stmt).scalar_one_or_none()

    def restore_seats_atomically(self, event_id: UUID, tickets: int) -> int | None:
        stmt = (
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + tickets)
            .returning(Event.seats_available)
        )
        return self._db.execute(stmt).scalar_one_or_none()
