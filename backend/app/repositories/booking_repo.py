from datetime import datetime
from uuid import UUID

from sqlalchemy import exists, select, update
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking, BookingStatus


class BookingRepository:
    """Concrete repository for Booking persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, booking_id: UUID) -> Booking | None:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.id == booking_id)
        )
        return self._db.execute(stmt).scalar_one_or_none()

    def exists_for_event(self, event_id: UUID) -> bool:
        stmt = select(exists().where(Booking.event_id == event_id))
        return bool(self._db.execute(stmt).scalar())

    def create(self, booking: Booking) -> Booking:
        self._db.add(booking)
        self._db.flush()
        self._db.refresh(booking)
        return booking

    def list_by_user(self, user_id: UUID) -> list[Booking]:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc())
        )
        return list(self._db.execute(stmt).scalars().all())

    def cancel_atomically(self, booking_id: UUID, now: datetime) -> UUID | None:
        stmt = (
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == BookingStatus.CONFIRMED)
            .values(status=BookingStatus.CANCELLED, cancelled_at=now)
            .returning(Booking.id)
        )
        return self._db.execute(stmt).scalar_one_or_none()
