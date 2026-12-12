from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from fastapi.testclient import TestClient

from app.models.event import Event, EventCategory


def test_search_events_requires_auth(client: TestClient) -> None:
    response = client.get("/api/events/search")

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"
