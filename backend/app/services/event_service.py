from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.exceptions import ConflictError
from app.models.event import Event
from app.repositories.event_repo import EventRepository
from app.schemas.event import EventCreate


class EventService:
    """Business logic for event management."""

    def __init__(self, db: Session, event_repo: EventRepository, clock: Clock) -> None:
        self._db = db
        self._event_repo = event_repo
        self._clock = clock

    def create_event(self, data: EventCreate) -> Event:
        """Create and persist a new event."""
        if self._event_repo.get_by_code(data.event_code) is not None:
            raise ConflictError("Event code already exists", code="EVENT_CODE_EXISTS")

        now = self._clock.now()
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
