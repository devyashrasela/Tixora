from sqlalchemy.orm import Session

from app.models.booking import Booking


class BookingRepository:
    """Concrete repository for Booking persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, booking: Booking) -> Booking:
        self._db.add(booking)
        self._db.flush()
        self._db.refresh(booking)
        return booking
