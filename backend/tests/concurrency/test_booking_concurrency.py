import os
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from sqlalchemy import delete, func, select
from sqlalchemy.orm import sessionmaker

from app.core.clock import SystemClock
from app.core.config import assert_test_database_url, normalize_database_url
from app.core.database import build_engine
from app.core.security import hash_password
from app.exceptions import ConflictError
from app.models.booking import Booking, BookingStatus
from app.models.event import Event, EventCategory
from app.models.user import User, UserRole
from app.repositories.booking_repo import BookingRepository
from app.repositories.event_repo import EventRepository
from app.services.booking_service import BookingService


@pytest.mark.parametrize("round_idx", [1, 2, 3])
def test_concurrent_booking_prevents_overselling(round_idx: int) -> None:
    raw_url = os.environ["TEST_DATABASE_URL"]
    url = normalize_database_url(raw_url)
    assert_test_database_url(url)

    thread_count = 12
    initial_seats = 3
    engine = build_engine(url, pool_size=16, max_overflow=10)
    SessionFactory = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    user_id = uuid.uuid4()
    event_id = uuid.uuid4()
    now = datetime.now(UTC)

    with SessionFactory() as setup_db:
        user = User(
            id=user_id,
            name="Race User",
            email=f"race-{round_idx}-{uuid.uuid4().hex[:6]}@example.com",
            password_hash=hash_password("password123", rounds=4),
            role=UserRole.USER,
            created_at=now,
        )
        event = Event(
            id=event_id,
            event_code=f"RACE-{round_idx}-{uuid.uuid4().hex[:6]}".upper(),
            name="Concurrent Concert",
            venue="Arena",
            category=EventCategory.CONCERT,
            starts_at=now + timedelta(days=3),
            ticket_price=Decimal("50.00"),
            seats_available=initial_seats,
            created_at=now,
            updated_at=now,
        )
        setup_db.add_all([user, event])
        setup_db.commit()

    barrier = threading.Barrier(thread_count)

    def _worker() -> str:
        with SessionFactory() as thread_db:
            loaded_user = thread_db.get(User, user_id)
            assert loaded_user is not None
            service = BookingService(
                db=thread_db,
                event_repo=EventRepository(thread_db),
                booking_repo=BookingRepository(thread_db),
                clock=SystemClock(),
            )
            barrier.wait(timeout=10)
            try:
                service.book_tickets(loaded_user, event_id, 1)
                return "booked"
            except ConflictError:
                thread_db.rollback()
                return "rejected"

    try:
        with ThreadPoolExecutor(max_workers=thread_count) as pool:
            futures = [pool.submit(_worker) for _ in range(thread_count)]
            results = [f.result(timeout=20) for f in futures]

        with SessionFactory() as verify_db:
            confirmed_count = verify_db.execute(
                select(func.count())
                .select_from(Booking)
                .where(
                    Booking.event_id == event_id,
                    Booking.status == BookingStatus.CONFIRMED,
                )
            ).scalar_one()
            final_event = verify_db.get(Event, event_id)
            assert final_event is not None

            assert results.count("booked") == initial_seats
            assert confirmed_count == initial_seats
            assert final_event.seats_available == 0
            assert final_event.seats_available >= 0
    finally:
        with SessionFactory() as cleanup_db:
            cleanup_db.execute(delete(Booking).where(Booking.event_id == event_id))
            cleanup_db.execute(delete(Event).where(Event.id == event_id))
            cleanup_db.execute(delete(User).where(User.id == user_id))
            cleanup_db.commit()
        engine.dispose()
