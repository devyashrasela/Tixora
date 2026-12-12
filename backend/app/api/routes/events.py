from datetime import datetime
from decimal import Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, status
from pydantic import AwareDatetime

from app.api.deps import (
    get_booking_service,
    get_clock,
    get_current_user,
    get_event_service,
    require_admin,
)
from app.core.clock import Clock
from app.models.event import EventCategory
from app.models.user import User
from app.schemas.booking import BookRequest, BookingResponse
from app.schemas.event import AddSeatsRequest, EventCreate, EventResponse, EventUpdate
from app.services.booking_service import BookingService
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("", response_model=list[EventResponse])
def list_events(
    _user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    clock: Clock = Depends(get_clock),
) -> list[EventResponse]:
    """List upcoming events."""
    now = clock.now()
    events = event_service.list_upcoming()
    return [EventResponse.from_event(event, now) for event in events]


@router.get("/search", response_model=list[EventResponse])
def search_events(
    q: str | None = None,
    venue: str | None = None,
    category: EventCategory | None = None,
    date_from: AwareDatetime | None = None,
    date_to: AwareDatetime | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    _user: User = Depends(get_current_user),
    event_service: EventService = Depends(get_event_service),
    clock: Clock = Depends(get_clock),
) -> list[EventResponse]:
    """Search upcoming events."""
    now = clock.now()
    events = event_service.search_events(
        q=q,
        venue=venue,
        category=category,
        date_from=date_from,
        date_to=date_to,
        min_price=min_price,
        max_price=max_price,
    )
    return [EventResponse.from_event(event, now) for event in events]


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    data: EventCreate,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
    clock: Clock = Depends(get_clock),
) -> EventResponse:
    """Create a new event."""
    event = event_service.create_event(data)
    return EventResponse.from_event(event, clock.now())


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: UUID,
    data: EventUpdate,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
    clock: Clock = Depends(get_clock),
) -> EventResponse:
    """Update editable fields of an event."""
    event = event_service.update_event(event_id, data)
    return EventResponse.from_event(event, clock.now())


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: UUID,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> None:
    """Delete an event."""
    event_service.delete_event(event_id)


@router.post(
    "/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_event(
    event_id: UUID,
    data: BookRequest,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
    clock: Clock = Depends(get_clock),
) -> BookingResponse:
    """Book tickets for an upcoming event."""
    booking = booking_service.book_tickets(current_user, event_id, data.tickets)
    return BookingResponse.from_booking(booking, clock.now())


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: UUID,
    data: AddSeatsRequest,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
    clock: Clock = Depends(get_clock),
) -> EventResponse:
    """Add seats to an event."""
    event = event_service.add_seats(event_id, data.seats)
    return EventResponse.from_event(event, clock.now())
