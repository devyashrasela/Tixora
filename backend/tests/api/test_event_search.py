from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from fastapi.testclient import TestClient
import pytest

from app.models.event import Event


def test_search_events_requires_auth(client: TestClient) -> None:
    response = client.get("/api/events/search")

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_search_excludes_past_events(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    now = datetime.now(UTC)
    event_factory(event_code="SRCH-PAST", starts_at=now - timedelta(hours=2))
    future = event_factory(event_code="SRCH-FUT", starts_at=now + timedelta(hours=2))

    response = client.get(
        "/api/events/search",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [future.event_code]


def test_search_by_name_q(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    match = event_factory(event_code="Q-1", name="PyCon India 2026")
    event_factory(event_code="Q-2", name="Jazz Night")

    response = client.get(
        "/api/events/search",
        params={"q": "pycon"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [match.event_code]


def test_search_by_venue(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    match = event_factory(event_code="VEN-1", venue="Bengaluru Palace")
    event_factory(event_code="VEN-2", venue="Mumbai Arena")

    response = client.get(
        "/api/events/search",
        params={"venue": "palace"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [match.event_code]


def test_search_by_category(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    match = event_factory(event_code="CAT-1", category="sports")
    event_factory(event_code="CAT-2", category="theatre")

    response = client.get(
        "/api/events/search",
        params={"category": "sports"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [match.event_code]


def test_search_by_custom_category_case_insensitively(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    match = event_factory(event_code="CAT-CUSTOM", category="workshop")
    event_factory(event_code="CAT-OTHER", category="lecture")

    response = client.get(
        "/api/events/search",
        params={"category": "WoRkShOp"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [match.event_code]


def test_search_by_inclusive_date_range(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    now = datetime.now(UTC)
    d_from = now + timedelta(days=2)
    d_to = now + timedelta(days=5)

    event_factory(event_code="DATE-BEFORE", starts_at=now + timedelta(days=1))
    on_start = event_factory(event_code="DATE-START", starts_at=d_from)
    on_end = event_factory(event_code="DATE-END", starts_at=d_to)
    event_factory(event_code="DATE-AFTER", starts_at=now + timedelta(days=6))

    response = client.get(
        "/api/events/search",
        params={"date_from": d_from.isoformat(), "date_to": d_to.isoformat()},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [
        on_start.event_code,
        on_end.event_code,
    ]


@pytest.mark.parametrize(
    "params",
    [
        {"date_from": "2026-12-20T10:00:00"},
        {"date_to": "2026-12-25T10:00:00"},
        {
            "date_from": "2026-12-25T10:00:00+00:00",
            "date_to": "2026-12-20T10:00:00+00:00",
        },
    ],
)
def test_search_rejects_naive_or_inverted_dates(
    client: TestClient, user_token: str, params: dict[str, str]
) -> None:
    response = client.get(
        "/api/events/search",
        params=params,
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_search_by_price_range(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    event_factory(event_code="P-LOW", ticket_price=Decimal("10.00"))
    mid = event_factory(event_code="P-MID", ticket_price=Decimal("50.00"))
    event_factory(event_code="P-HIGH", ticket_price=Decimal("200.00"))

    response = client.get(
        "/api/events/search",
        params={"min_price": "25.00", "max_price": "100.00"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [mid.event_code]


def test_search_rejects_min_price_greater_than_max_price(
    client: TestClient, user_token: str
) -> None:
    response = client.get(
        "/api/events/search",
        params={"min_price": "100.00", "max_price": "50.00"},
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_search_with_combined_filters(
    client: TestClient, user_token: str, event_factory: Callable[..., Event]
) -> None:
    now = datetime.now(UTC)
    target = event_factory(
        event_code="COMB-1",
        name="Rock Concert",
        venue="Stadium",
        category="concert",
        starts_at=now + timedelta(days=3),
        ticket_price=Decimal("75.00"),
    )
    event_factory(
        event_code="COMB-2",
        name="Rock Concert",
        venue="Club",
        category="concert",
        starts_at=now + timedelta(days=3),
        ticket_price=Decimal("75.00"),
    )
    event_factory(
        event_code="COMB-3",
        name="Rock Concert",
        venue="Stadium",
        category="concert",
        starts_at=now + timedelta(days=3),
        ticket_price=Decimal("200.00"),
    )

    response = client.get(
        "/api/events/search",
        params={
            "q": "rock",
            "venue": "stadium",
            "category": "concert",
            "max_price": "100.00",
        },
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == [target.event_code]
