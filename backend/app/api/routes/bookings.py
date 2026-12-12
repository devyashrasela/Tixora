from fastapi import APIRouter, Depends

from app.api.deps import get_booking_service, get_current_user
from app.models.user import User
from app.schemas.booking import BookingResponse
from app.services.booking_service import BookingService

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("/me", response_model=list[BookingResponse])
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> list[BookingResponse]:
    """Return bookings belonging to the authenticated user."""
    bookings = booking_service.list_user_bookings(current_user)
    return [BookingResponse.model_validate(b) for b in bookings]
