from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StrictInt

from app.models.booking import Booking, BookingStatus
from app.models.event import EventCategory


class BookRequest(BaseModel):
    """Request payload for booking tickets."""

    tickets: StrictInt = Field(ge=1)


class EventSummary(BaseModel):
    """Compact event summary nested inside BookingResponse."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    event_code: str
    name: str
    venue: str
    category: EventCategory
    starts_at: datetime


class BookingResponse(BaseModel):
    """Booking response with nested event summary."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    event_id: UUID
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus
    cancelled_at: datetime | None
    can_cancel: bool
    event: EventSummary

    @classmethod
    def from_booking(cls, booking: Booking, now: datetime) -> "BookingResponse":
        """Build response schema including derived flags."""
        return cls(
            id=booking.id,
            user_id=booking.user_id,
            event_id=booking.event_id,
            tickets=booking.tickets,
            total_price=booking.total_price,
            booked_at=booking.booked_at,
            status=booking.status,
            cancelled_at=booking.cancelled_at,
            can_cancel=(
                booking.status == BookingStatus.CONFIRMED
                and not booking.event.has_started(now)
            ),
            event=EventSummary.model_validate(booking.event),
        )
