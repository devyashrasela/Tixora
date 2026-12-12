from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from fastapi.testclient import TestClient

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
