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
