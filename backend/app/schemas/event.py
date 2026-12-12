from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, field_validator

from app.models.event import EventCategory


class EventCreate(BaseModel):
    """Request payload for creating an event."""

    event_code: str
    name: str
    venue: str
    category: EventCategory
    starts_at: datetime
    ticket_price: Decimal
    seats_available: int

    @field_validator("event_code", mode="before")
    @classmethod
    def _normalize_event_code(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().upper()
        return value


class EventResponse(BaseModel):
    """Public event representation."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    event_code: str
    name: str
    venue: str
    category: EventCategory
    starts_at: datetime
    ticket_price: Decimal
    seats_available: int
    created_at: datetime
    updated_at: datetime
