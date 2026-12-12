from fastapi import APIRouter, Depends, status

from app.api.deps import get_current_user, get_event_service, require_admin
from app.models.user import User
from app.schemas.event import EventCreate, EventResponse
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.get("", response_model=list[EventResponse])
def list_events(
    _user: User = Depends(get_current_user),
) -> list[EventResponse]:
    """List upcoming events."""
    return []


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    data: EventCreate,
    _admin: User = Depends(require_admin),
    event_service: EventService = Depends(get_event_service),
) -> EventResponse:
    """Create a new event."""
    event = event_service.create_event(data)
    return EventResponse.model_validate(event)
