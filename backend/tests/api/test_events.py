from collections.abc import Callable
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.models.event import Event


def _future_iso(days: int = 7) -> str:
    return (datetime.now(UTC) + timedelta(days=days)).isoformat()


def test_admin_can_create_event(client: TestClient, admin_token: str) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "CONF-2026",
            "name": "PyCon India",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 200,
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["event_code"] == "CONF-2026"
    assert body["name"] == "PyCon India"
    assert body["venue"] == "Bengaluru"
    assert body["category"] == "conference"
    assert body["ticket_price"] == "99.99"
    assert body["seats_available"] == 200
    assert "id" in body


def test_creating_event_with_a_custom_category_returns_201(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "WORKSHOP-2026",
            "name": "Creative Workshop",
            "venue": "Bengaluru",
            "category": "workshop",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 200,
        },
    )

    assert response.status_code == 201
    assert response.json()["category"] == "workshop"


def test_category_is_trimmed_and_lowercased_on_create_and_update(
    client: TestClient, admin_token: str
) -> None:
    headers = {"Authorization": f"Bearer {admin_token}"}
    payload = {
        "event_code": "CATEGORY-NORMALIZATION",
        "name": "Category Normalization",
        "venue": "Bengaluru",
        "category": "  Workshop ",
        "starts_at": _future_iso(10),
        "ticket_price": "99.99",
        "seats_available": 200,
    }

    create_response = client.post("/api/events", headers=headers, json=payload)

    assert create_response.status_code == 201
    event_id = create_response.json()["id"]

    update_response = client.put(
        f"/api/events/{event_id}",
        headers=headers,
        json={**payload, "category": "  TECH TALK "},
    )

    assert update_response.status_code == 200
    assert create_response.json()["category"] == "workshop"
    assert update_response.json()["category"] == "tech talk"


@pytest.mark.parametrize("category", ["", "   ", "x" * 51])
def test_empty_whitespace_and_over_50_character_categories_are_rejected_with_422_validation_error(
    client: TestClient, admin_token: str, category: str
) -> None:
    with TestClient(client.app, raise_server_exceptions=False) as response_client:
        response = response_client.post(
            "/api/events",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "event_code": "INVALID-CATEGORY",
                "name": "Invalid Category",
                "venue": "Bengaluru",
                "category": category,
                "starts_at": _future_iso(10),
                "ticket_price": "99.99",
                "seats_available": 200,
            },
        )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_non_admin_cannot_create_event(client: TestClient, user_token: str) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "event_code": "CONF-2026",
            "name": "PyCon India",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 200,
        },
    )

    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"


def test_create_event_normalizes_event_code_uppercase(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "  conf-2026 ",
            "name": "PyCon India",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 200,
        },
    )

    assert response.status_code == 201
    assert response.json()["event_code"] == "CONF-2026"


@pytest.mark.parametrize(
    "overrides",
    [
        {"ticket_price": "-1.00"},
        {"event_code": "bad code!"},
        {"name": "   "},
        {"venue": ""},
    ],
)
def test_create_event_rejects_invalid_payloads(
    client: TestClient, admin_token: str, overrides: dict[str, object]
) -> None:
    payload: dict[str, object] = {
        "event_code": "CONF-2026",
        "name": "PyCon India",
        "venue": "Bengaluru",
        "category": "conference",
        "starts_at": _future_iso(10),
        "ticket_price": "99.99",
        "seats_available": 200,
        **overrides,
    }
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json=payload,
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_ticket_price_above_99_999_999_99_returns_422_validation_error(
    client: TestClient, admin_token: str
) -> None:
    with TestClient(client.app, raise_server_exceptions=False) as response_client:
        response = response_client.post(
            "/api/events",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "event_code": "PRICE-OVERFLOW",
                "name": "Price Overflow",
                "venue": "Bengaluru",
                "category": "conference",
                "starts_at": _future_iso(10),
                "ticket_price": "100000000.00",
                "seats_available": 10,
            },
        )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_create_event_accepts_seats_over_1_000_000(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "CAP-REMOVED-1",
            "name": "PyCon India",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 1_000_001,
        },
    )

    assert response.status_code == 201
    assert response.json()["seats_available"] == 1_000_001


def test_seats_available_above_2_147_483_647_on_create_returns_422_validation_error(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "INTEGER-OVERFLOW",
            "name": "PyCon India",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "99.99",
            "seats_available": 2_147_483_648,
        },
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_create_event_rejects_duplicate_event_code(
    client: TestClient, admin_token: str
) -> None:
    payload = {
        "event_code": "DUP-2026",
        "name": "PyCon India",
        "venue": "Bengaluru",
        "category": "conference",
        "starts_at": _future_iso(10),
        "ticket_price": "99.99",
        "seats_available": 200,
    }
    first = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json=payload,
    )
    assert first.status_code == 201

    second = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={**payload, "event_code": "dup-2026"},
    )
    assert second.status_code == 409
    assert second.json()["code"] == "EVENT_CODE_EXISTS"


def test_create_event_rejects_past_starts_at(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "PAST-2026",
            "name": "Past Event",
            "venue": "Bengaluru",
            "category": "conference",
            "starts_at": _future_iso(-1),
            "ticket_price": "99.99",
            "seats_available": 50,
        },
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_list_events_requires_auth(client: TestClient) -> None:
    response = client.get("/api/events")

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_list_events_excludes_past_events(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    now = datetime.now(UTC)
    event_factory(event_code="PAST-1", starts_at=now - timedelta(hours=1))
    future = event_factory(event_code="FUT-1", starts_at=now + timedelta(hours=2))

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    codes = [item["event_code"] for item in response.json()]
    assert codes == [future.event_code]


def test_list_events_includes_sold_out_events(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    sold_out = event_factory(event_code="ZERO-1", seats_available=0)

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    codes = [item["event_code"] for item in response.json()]
    assert sold_out.event_code in codes


def test_list_events_sorts_by_starts_at_ascending(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    now = datetime.now(UTC)
    later = event_factory(event_code="LATER-1", starts_at=now + timedelta(days=5))
    sooner = event_factory(event_code="SOONER-1", starts_at=now + timedelta(days=1))

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    codes = [item["event_code"] for item in response.json()]
    assert codes == [sooner.event_code, later.event_code]


def test_list_events_includes_derived_flags(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    event_factory(event_code="OPEN-1", seats_available=10)
    event_factory(event_code="FULL-1", seats_available=0)

    response = client.get(
        "/api/events",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    by_code = {item["event_code"]: item for item in response.json()}
    assert by_code["OPEN-1"]["has_started"] is False
    assert by_code["OPEN-1"]["is_sold_out"] is False
    assert by_code["FULL-1"]["has_started"] is False
    assert by_code["FULL-1"]["is_sold_out"] is True


def test_admin_can_update_event_without_altering_seats(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="OLD-1", seats_available=42)
    new_start = _future_iso(20)

    response = client.put(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "new-1",
            "name": "Updated Name",
            "venue": "New Venue",
            "category": "sports",
            "starts_at": new_start,
            "ticket_price": "125.00",
            "seats_available": 999,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["event_code"] == "NEW-1"
    assert body["name"] == "Updated Name"
    assert body["venue"] == "New Venue"
    assert body["category"] == "sports"
    assert body["ticket_price"] == "125.00"
    assert body["seats_available"] == 42


def test_non_admin_cannot_update_event(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="UPD-1")
    response = client.put(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {user_token}"},
        json={
            "event_code": "UPD-2",
            "name": "Updated",
            "venue": "New Venue",
            "category": "sports",
            "starts_at": _future_iso(20),
            "ticket_price": "50.00",
        },
    )

    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"


def test_update_missing_event_returns_404(
    client: TestClient, admin_token: str
) -> None:
    response = client.put(
        "/api/events/00000000-0000-0000-0000-000000000099",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "MISS-1",
            "name": "Missing",
            "venue": "Nowhere",
            "category": "sports",
            "starts_at": _future_iso(20),
            "ticket_price": "50.00",
        },
    )

    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


def test_update_event_rejects_past_starts_at(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="UPD-PAST-1")
    response = client.put(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": "UPD-PAST-1",
            "name": "Past Update",
            "venue": "Main Hall",
            "category": "conference",
            "starts_at": _future_iso(-1),
            "ticket_price": "50.00",
        },
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_update_event_rejects_duplicate_event_code(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event_a = event_factory(event_code="CODE-A")
    event_b = event_factory(event_code="CODE-B")

    response = client.put(
        f"/api/events/{event_b.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={
            "event_code": event_a.event_code,
            "name": "Conflict Update",
            "venue": "Main Hall",
            "category": "conference",
            "starts_at": _future_iso(10),
            "ticket_price": "50.00",
        },
    )

    assert response.status_code == 409
    assert response.json()["code"] == "EVENT_CODE_EXISTS"


def test_admin_can_delete_event(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="DEL-1")

    response = client.delete(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 204
    assert response.content == b""


def test_non_admin_cannot_delete_event(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="DEL-USER-1")

    response = client.delete(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"


def test_delete_missing_event_returns_404(
    client: TestClient, admin_token: str
) -> None:
    response = client.delete(
        "/api/events/00000000-0000-0000-0000-000000000099",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


def test_delete_event_with_bookings_returns_409(
    client: TestClient,
    admin_token: str,
    user_token: str,
    event_factory: Callable[..., Event],
) -> None:
    event = event_factory(event_code="DEL-BOOKED-1", seats_available=10)
    book_resp = client.post(
        f"/api/events/{event.id}/book",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"tickets": 1},
    )
    assert book_resp.status_code == 201

    response = client.delete(
        f"/api/events/{event.id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 409
    assert response.json()["code"] == "EVENT_HAS_BOOKINGS"


def test_admin_can_add_seats(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="ADD-SEATS-1", seats_available=25)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": 50},
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 75


def test_non_admin_cannot_add_seats(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="ADD-USER-1", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        headers={"Authorization": f"Bearer {user_token}"},
        json={"seats": 10},
    )

    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"


def test_add_seats_missing_event_returns_404(
    client: TestClient, admin_token: str
) -> None:
    response = client.post(
        "/api/events/00000000-0000-0000-0000-000000000099/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": 10},
    )

    assert response.status_code == 404
    assert response.json()["code"] == "NOT_FOUND"


@pytest.mark.parametrize("bad_seats", [2.5, "2", 2.0, True, 0, -1])
def test_add_seats_rejects_invalid_counts(
    client: TestClient,
    admin_token: str,
    event_factory: Callable[..., Event],
    bad_seats: object,
) -> None:
    event = event_factory(event_code="ADD-BAD-1", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": bad_seats},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_add_seats_accepts_over_1_000_000(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="ADD-CAP-1", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": 1_000_001},
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 1_000_011


def test_add_seats_count_above_2_147_483_647_returns_422_validation_error(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(event_code="ADD-COUNT-OVERFLOW", seats_available=10)

    response = client.post(
        f"/api/events/{event.id}/add-seats",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"seats": 2_147_483_648},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_add_seats_that_would_overflow_available_seats_returns_422_validation_error(
    client: TestClient, admin_token: str, event_factory: Callable[..., Event]
) -> None:
    event = event_factory(
        event_code="ADD-TOTAL-OVERFLOW",
        seats_available=2_147_483_640,
    )

    with TestClient(client.app, raise_server_exceptions=False) as response_client:
        response = response_client.post(
            f"/api/events/{event.id}/add-seats",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"seats": 8},
        )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"
