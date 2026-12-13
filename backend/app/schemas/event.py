from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictInt, field_validator

from app.models.event import MAX_POSTGRES_INTEGER, MAX_TICKET_PRICE, Event


class EventEditableFields(BaseModel):
    """Editable event fields shared by create and update."""

    event_code: str = Field(pattern=r"^[A-Z0-9][A-Z0-9_-]{1,31}$")
    name: str = Field(min_length=1, max_length=150)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=50)
    starts_at: AwareDatetime
    ticket_price: Decimal = Field(ge=0, le=MAX_TICKET_PRICE)

    @field_validator("event_code", mode="before")
    @classmethod
    def _normalize_event_code(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().upper()
        return value

    @field_validator("name", "venue", mode="before")
    @classmethod
    def _strip_text(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("category", mode="before")
    @classmethod
    def _normalize_category(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().lower()
        return value


class EventCreate(EventEditableFields):
    """Request payload for creating an event."""

    seats_available: StrictInt = Field(ge=0, le=MAX_POSTGRES_INTEGER)


class EventUpdate(EventEditableFields):
    """Request payload for updating editable event fields (never alters seats)."""


class AddSeatsRequest(BaseModel):
    """Request payload for adding seats to an event."""

    seats: StrictInt = Field(ge=1, le=MAX_POSTGRES_INTEGER)


class EventResponse(BaseModel):
    """Public event representation."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    event_code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: Decimal
    seats_available: int
    has_started: bool
    is_sold_out: bool
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_event(cls, event: Event, now: datetime) -> "EventResponse":
        """Build response schema including clock-derived flags."""
        return cls(
            id=event.id,
            event_code=event.event_code,
            name=event.name,
            venue=event.venue,
            category=event.category,
            starts_at=event.starts_at,
            ticket_price=event.ticket_price,
            seats_available=event.seats_available,
            has_started=event.has_started(now),
            is_sold_out=event.is_sold_out,
            created_at=event.created_at,
            updated_at=event.updated_at,
        )
