from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import create_access_token
from app.core.config import get_settings
from app.models.booking import Booking, BookingStatus
from app.models.event import Event
from app.models.user import User


def test_get_my_bookings_requires_auth(client: TestClient) -> None:
    response = client.get("/api/bookings/me")

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_get_my_bookings_returns_only_caller_bookings(
    client: TestClient,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
) -> None:
    settings = get_settings()
    user_a = user_factory(email="usera@example.com")
    user_b = user_factory(email="userb@example.com")
    token_a = create_access_token(
        subject=str(user_a.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    token_b = create_access_token(
        subject=str(user_b.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    event = event_factory(event_code="MINE-1", seats_available=20)

    b_a = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {token_a}"},
        json={"tickets": 1},
    ).json()
    client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {token_b}"},
        json={"tickets": 2},
    )

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token_a}"},
    )

    assert response.status_code == 200
    ids = [item["id"] for item in response.json()]
    assert ids == [b_a["id"]]


def test_get_my_bookings_orders_by_booked_at_desc_and_includes_cancelled(
    client: TestClient,
    db_session: Session,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
) -> None:
    settings = get_settings()
    user = user_factory(email="order@example.com")
    token = create_access_token(
        subject=str(user.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    event = event_factory(event_code="ORD-1", seats_available=10)
    now = datetime.now(UTC)

    older = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=1,
        total_price=Decimal("50.00"),
        booked_at=now - timedelta(hours=2),
        status=BookingStatus.CONFIRMED,
    )
    newer_cancelled = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=1,
        total_price=Decimal("50.00"),
        booked_at=now - timedelta(hours=1),
        status=BookingStatus.CANCELLED,
        cancelled_at=now - timedelta(minutes=30),
    )
    db_session.add(older)
    db_session.commit()
    db_session.add(newer_cancelled)
    db_session.commit()

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    items = response.json()
    assert [item["id"] for item in items] == [str(newer_cancelled.id), str(older.id)]
    assert items[0]["status"] == "cancelled"


def test_get_my_bookings_includes_nested_event_summary(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(
        event_code="SUM-1",
        name="Jazz Fest",
        venue="Blue Note",
        seats_available=10,
    )
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )
    assert book_resp.status_code == 201

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    summary = response.json()[0]["event"]
    assert summary["id"] == str(event.id)
    assert summary["event_code"] == "SUM-1"
    assert summary["name"] == "Jazz Fest"
    assert summary["venue"] == "Blue Note"
    assert summary["category"] == "concert"
    assert "starts_at" in summary


def test_can_cancel_is_true_for_future_confirmed_booking(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(event_code="CAN-1", seats_available=10)
    client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert response.json()[0]["can_cancel"] is True


def test_can_cancel_is_false_for_cancelled_booking(
    client: TestClient,
    db_session: Session,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
) -> None:
    settings = get_settings()
    user = user_factory(email="can-false@example.com")
    token = create_access_token(
        subject=str(user.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    event = event_factory(event_code="CAN-2", seats_available=10)
    now = datetime.now(UTC)
    cancelled = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=1,
        total_price=Decimal("50.00"),
        booked_at=now - timedelta(hours=1),
        status=BookingStatus.CANCELLED,
        cancelled_at=now,
    )
    db_session.add(cancelled)
    db_session.commit()

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()[0]["can_cancel"] is False


def test_can_cancel_is_false_when_event_has_started(
    client: TestClient,
    db_session: Session,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
) -> None:
    settings = get_settings()
    user = user_factory(email="can-started@example.com")
    token = create_access_token(
        subject=str(user.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    now = datetime.now(UTC)
    started = event_factory(
        event_code="CAN-3",
        starts_at=now - timedelta(minutes=5),
        seats_available=10,
    )
    booking = Booking(
        user_id=user.id,
        event_id=started.id,
        tickets=1,
        total_price=Decimal("50.00"),
        booked_at=now - timedelta(hours=2),
        status=BookingStatus.CONFIRMED,
    )
    db_session.add(booking)
    db_session.commit()

    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()[0]["can_cancel"] is False


def test_owner_can_cancel_booking_and_restore_seats(
    client: TestClient,
    db_session: Session,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(event_code="CANC-1", seats_available=10)
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 4},
    )
    assert book_resp.status_code == 201
    booking_id = book_resp.json()["id"]

    cancel_resp = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert cancel_resp.status_code == 200
    body = cancel_resp.json()
    assert body["status"] == "cancelled"
    assert body["cancelled_at"] is not None
    assert body["can_cancel"] is False

    db_session.refresh(event)
    assert event.seats_available == 10


def test_cancel_missing_booking_returns_404(
    client: TestClient, user_token: str
) -> None:
    response = client.post(
        "/api/bookings/00000000-0000-0000-0000-000000000099/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


def test_non_owner_cannot_cancel_booking(
    client: TestClient,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
    db_session: Session,
) -> None:
    settings = get_settings()
    owner = user_factory(email="owner@example.com")
    other = user_factory(email="other@example.com")
    owner_token = create_access_token(
        subject=str(owner.id),
        secret=settings.jwt_secret,
        expires_minutes=settings.access_token_expire_minutes,
        now=datetime.now(UTC),
    )
    other_token = create_access_token(
        subject=str(other.id),
        secret=settings.jwt_secret,
        expires_minutes=settings.access_token_expire_minutes,
        now=datetime.now(UTC),
    )
    event = event_factory(seats_available=10)
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": 2},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert book_resp.status_code == 201
    booking_id = book_resp.json()["id"]

    cancel_resp = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {other_token}"},
    )

    assert cancel_resp.status_code == 403
    assert cancel_resp.json()["code"] == "FORBIDDEN"
    db_session.refresh(event)
    assert event.seats_available == 8


def test_cancel_already_cancelled_booking_returns_409(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
    db_session: Session,
) -> None:
    event = event_factory(seats_available=10)
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        json={"tickets": 3},
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert book_resp.status_code == 201
    booking_id = book_resp.json()["id"]

    first_cancel = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert first_cancel.status_code == 200

    second_cancel = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert second_cancel.status_code == 409
    assert second_cancel.json()["code"] == "BOOKING_ALREADY_CANCELLED"
    db_session.refresh(event)
    assert event.seats_available == 10


def test_cancel_after_event_started_returns_409(
    client: TestClient,
    user_factory: Callable[..., User],
    event_factory: Callable[..., Event],
    db_session: Session,
) -> None:
    settings = get_settings()
    user = user_factory(email="latecancel@example.com")
    token = create_access_token(
        subject=str(user.id),
        secret=settings.jwt_secret,
        expires_minutes=settings.access_token_expire_minutes,
        now=datetime.now(UTC),
    )
    past_event = event_factory(
        starts_at=datetime.now(UTC) - timedelta(hours=1),
        seats_available=5,
    )
    booking = Booking(
        user_id=user.id,
        event_id=past_event.id,
        tickets=2,
        total_price=Decimal("100.00"),
        booked_at=datetime.now(UTC) - timedelta(days=1),
        status=BookingStatus.CONFIRMED,
    )
    db_session.add(booking)
    db_session.flush()

    response = client.post(
        f"/api/bookings/{booking.id}/cancel",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 409
    assert response.json()["code"] == "EVENT_STARTED"
    db_session.refresh(past_event)
    assert past_event.seats_available == 5
