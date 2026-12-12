from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.booking import BookingResponse

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("/me", response_model=list[BookingResponse])
def get_my_bookings(
    _current_user: User = Depends(get_current_user),
) -> list[BookingResponse]:
    """Return bookings belonging to the authenticated user."""
    return []
