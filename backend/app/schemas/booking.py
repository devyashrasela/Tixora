from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StrictInt

from app.models.booking import BookingStatus


class BookRequest(BaseModel):
    """Request payload for booking tickets."""

    tickets: StrictInt = Field(ge=1)


class BookingResponse(BaseModel):
    """Booking response without derived/nested fields yet (added in Phase 6)."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    event_id: UUID
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus
    cancelled_at: datetime | None
