from sqlalchemy.orm import Session

from app.core.clock import Clock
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
        created = self._event_repo.create(event)
        self._db.commit()
        return created
