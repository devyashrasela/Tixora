from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictInt, field_validator

from app.models.event import EventCategory


class EventCreate(BaseModel):
    """Request payload for creating an event."""

    event_code: str = Field(pattern=r"^[A-Z0-9][A-Z0-9_-]{1,31}$")
    name: str = Field(min_length=1, max_length=150)
    venue: str = Field(min_length=1, max_length=200)
    category: EventCategory
    starts_at: AwareDatetime
    ticket_price: Decimal = Field(ge=0)
    seats_available: StrictInt = Field(ge=0, le=1_000_000)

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
