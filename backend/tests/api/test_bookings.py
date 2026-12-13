from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking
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
    assert body["can_cancel"] is True
    assert "event" in body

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


def test_booking_total_price_exceeding_numeric_10_2_range_does_not_return_500(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(
        event_code="PRICE-OVERFLOW",
        ticket_price=Decimal("99999999.99"),
        seats_available=2,
    )

    with TestClient(client.app, raise_server_exceptions=False) as response_client:
        response = response_client.post(
            f"/api/events/{event.id}/book",
            headers={"Authorization": f"Bearer {user_token}"},
            json={"tickets": 2},
        )

    assert response.status_code == 201
    assert response.json()["total_price"] == "199999999.98"


def test_price_update_does_not_alter_existing_booking_total_price(
    client: TestClient,
    db_session: Session,
    user_token: str,
    admin_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(
        event_code="SNAP-1",
        ticket_price=Decimal("25.00"),
        seats_available=10,
    )
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 2},
    )
    assert book_resp.status_code == 201
    booking_id = book_resp.json()["id"]

    upd_resp = client.put(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": event.event_code,
            "name": event.name,
            "venue": event.venue,
            "category": event.category,
            "starts_at": (datetime.now(UTC) + timedelta(days=5)).isoformat(),
            "ticket_price": "99.00",
        },
    )
    assert upd_resp.status_code == 200

    booking = db_session.execute(
        select(Booking).where(Booking.id == booking_id)
    ).scalar_one()
    assert booking.total_price == Decimal("50.00")


@pytest.mark.parametrize("bad_tickets", [2.5, "2", 2.0, True, 0, -1])
def test_reject_invalid_ticket_counts(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
    bad_tickets: object,
) -> None:
    event = event_factory(event_code="VAL-1", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": bad_tickets},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_booking_missing_event_returns_404(
    client: TestClient, user_token: str
) -> None:
    response = client.post(
        "/api/events/00000000-0000-0000-0000-000000000099/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )

    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


def test_booking_insufficient_seats_returns_409_and_leaves_seats_unchanged(
    client: TestClient,
    db_session: Session,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(event_code="SEATS-LOW", seats_available=2)

    response = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 3},
    )

    assert response.status_code == 409
    assert response.json()["code"] == "INSUFFICIENT_SEATS"
    db_session.refresh(event)
    assert event.seats_available == 2


def test_booking_started_event_returns_409(
    client: TestClient,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    started = event_factory(
        event_code="STARTED-1",
        starts_at=datetime.now(UTC) - timedelta(minutes=1),
        seats_available=10,
    )

    response = client.post(
        f"/api/events/{started.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )

    assert response.status_code == 409
    assert response.json()["code"] == "EVENT_STARTED"
