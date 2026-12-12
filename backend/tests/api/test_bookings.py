from collections.abc import Callable
from decimal import Decimal

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.event import Event


def test_user_can_book_tickets_and_decrement_seats(
    client: TestClient,
    db_session: Session,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(
        event_code="BOOK-1",
        ticket_price=Decimal("40.00"),
        seats_available=10,
    )

    response = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 3},
    )

    assert response.status_code == 201
    body = response.json()
    assert body["event_id"] == str(event.id)
    assert body["tickets"] == 3
    assert body["status"] == "confirmed"
    assert "can_cancel" not in body
    assert "event" not in body

    db_session.refresh(event)
    assert event.seats_available == 7


def test_booking_stores_total_price(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(
        event_code="PRICE-1",
        ticket_price=Decimal("39.99"),
        seats_available=10,
    )

    response = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )

    assert response.status_code == 201
    assert response.json()["total_price"] == "79.98"
