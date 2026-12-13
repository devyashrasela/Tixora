from datetime import datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.exceptions import ConflictError, DomainValidationError, NotFoundError
from app.models.event import MAX_POSTGRES_INTEGER, Event
from app.repositories.booking_repo import BookingRepository
from app.repositories.event_repo import EventRepository
from app.schemas.event import EventCreate, EventUpdate


class EventService:
    """Business logic for event management."""

    def __init__(
        self,
        db: Session,
        event_repo: EventRepository,
        clock: Clock,
        booking_repo: BookingRepository | None = None,
    ) -> None:
        self._db = db
        self._event_repo = event_repo
        self._clock = clock
        self._booking_repo = booking_repo

    def create_event(self, data: EventCreate) -> Event:
        """Create and persist a new event."""
        now = self._clock.now()
        if data.starts_at <= now:
            raise DomainValidationError("Event start time must be in the future")
        if self._event_repo.get_by_code(data.event_code) is not None:
            raise ConflictError("Event code already exists", code="EVENT_CODE_EXISTS")

        event = Event(
            event_code=data.event_code,
            name=data.name,
            venue=data.venue,
            category=data.category,
            starts_at=data.starts_at,
            ticket_price=data.ticket_price,
            seats_available=data.seats_available,
            created_at=now,
            updated_at=now,
        )
        try:
            created = self._event_repo.create(event)
            self._db.commit()
        except IntegrityError as exc:
            self._db.rollback()
            raise ConflictError("Event code already exists", code="EVENT_CODE_EXISTS") from exc
        return created

    def list_upcoming(self) -> list[Event]:
        """Return all upcoming events."""
        return self._event_repo.list_upcoming(self._clock.now())

    def search_events(
        self,
        *,
        q: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        date_from: datetime | None = None,
        date_to: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
    ) -> list[Event]:
        """Search upcoming events."""
        if date_from is not None and date_to is not None and date_from > date_to:
            raise DomainValidationError("date_from must not be after date_to")
        if min_price is not None and max_price is not None and min_price > max_price:
            raise DomainValidationError("min_price must not exceed max_price")
        return self._event_repo.search(
            now=self._clock.now(),
            q=q,
            venue=venue,
            category=category,
            date_from=date_from,
            date_to=date_to,
            min_price=min_price,
            max_price=max_price,
        )

    def update_event(self, event_id: UUID, data: EventUpdate) -> Event:
        """Replace all editable fields of an event without altering seats_available."""
        now = self._clock.now()
        if data.starts_at <= now:
            raise DomainValidationError("Event start time must be in the future")
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found", code="NOT_FOUND")
        existing = self._event_repo.get_by_code(data.event_code)
        if existing is not None and existing.id != event.id:
            raise ConflictError("Event code already exists", code="EVENT_CODE_EXISTS")

        event.event_code = data.event_code
        event.name = data.name
        event.venue = data.venue
        event.category = data.category
        event.starts_at = data.starts_at
        event.ticket_price = data.ticket_price
        event.updated_at = now
        try:
            self._db.commit()
        except IntegrityError as exc:
            self._db.rollback()
            raise ConflictError("Event code already exists", code="EVENT_CODE_EXISTS") from exc
        self._db.refresh(event)
        return event

    def delete_event(self, event_id: UUID) -> None:
        """Delete an event if it has no bookings."""
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found", code="NOT_FOUND")
        if self._booking_repo is not None and self._booking_repo.exists_for_event(event_id):
            raise ConflictError("Cannot delete event with existing bookings", code="EVENT_HAS_BOOKINGS")
        try:
            self._event_repo.delete(event)
            self._db.commit()
        except IntegrityError as exc:
            self._db.rollback()
            raise ConflictError(
                "Cannot delete event with existing bookings", code="EVENT_HAS_BOOKINGS"
            ) from exc

    def add_seats(self, event_id: UUID, seats: int) -> Event:
        """Atomically add seats to an event."""
        event = self._event_repo.add_seats(event_id, seats, self._clock.now())
        if event is None:
            if self._event_repo.get_by_id(event_id) is None:
                raise NotFoundError("Event not found", code="NOT_FOUND")
            raise DomainValidationError(
                f"Adding seats cannot exceed {MAX_POSTGRES_INTEGER}"
            )
        self._db.commit()
        return event
