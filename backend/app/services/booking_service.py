from uuid import UUID

from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.models.booking import Booking, BookingStatus
from app.models.user import User
from app.repositories.booking_repo import BookingRepository
from app.repositories.event_repo import EventRepository


class BookingService:
    """Business logic for ticket bookings and cancellations."""

    def __init__(
        self,
        db: Session,
        event_repo: EventRepository,
        booking_repo: BookingRepository,
        clock: Clock,
    ) -> None:
        self._db = db
        self._event_repo = event_repo
        self._booking_repo = booking_repo
        self._clock = clock

    def book_tickets(self, user: User, event_id: UUID, tickets: int) -> Booking:
        """Book tickets using an atomic conditional UPDATE on seats_available."""
        now = self._clock.now()
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found", code="NOT_FOUND")
        if event.has_started(now):
            raise ConflictError("Event has already started", code="EVENT_STARTED")

        remaining = self._event_repo.decrement_seats_atomically(event_id, tickets)
        if remaining is None:
            self._db.rollback()
            raise ConflictError("Insufficient seats available", code="INSUFFICIENT_SEATS")

        booking = Booking(
            user_id=user.id,
            event_id=event.id,
            tickets=tickets,
            total_price=event.ticket_price * tickets,
            booked_at=now,
            status=BookingStatus.CONFIRMED,
        )
        created = self._booking_repo.create(booking)
        self._db.commit()
        return created

    def list_user_bookings(self, user: User) -> list[Booking]:
        """Return bookings belonging to the given user."""
        return self._booking_repo.list_by_user(user.id)

    def cancel_booking(self, user: User, booking_id: UUID) -> Booking:
        """Cancel a booking atomically and restore seats in one transaction."""
        now = self._clock.now()
        booking = self._booking_repo.get_by_id(booking_id)
        if booking is None:
            raise NotFoundError("Booking not found", code="NOT_FOUND")
        if booking.user_id != user.id:
            raise ForbiddenError("Cannot cancel another user's booking", code="FORBIDDEN")
        if booking.status != BookingStatus.CONFIRMED:
            raise ConflictError(
                "Booking is already cancelled", code="BOOKING_ALREADY_CANCELLED"
            )
        if booking.event.has_started(now):
            raise ConflictError("Event has already started", code="EVENT_STARTED")

        cancelled_id = self._booking_repo.cancel_atomically(booking_id, now)
        if cancelled_id is None:
            raise ConflictError(
                "Booking is already cancelled", code="BOOKING_ALREADY_CANCELLED"
            )

        self._event_repo.restore_seats_atomically(booking.event_id, booking.tickets)
        self._db.commit()
        self._db.refresh(booking)
        self._db.refresh(booking.event)
        return booking
