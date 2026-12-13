from datetime import UTC, datetime
from uuid import uuid4

import pytest
from sqlalchemy import delete, func, select
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.models.event import Event
from app.models.user import User, UserRole
from scripts import seed_admin as seed_admin_script
from scripts.seed_admin import seed_admin


def test_seed_admin_creates_admin_idempotently(db_session: Session) -> None:
    admin = seed_admin(
        db=db_session,
        email="SeedAdmin@Example.com",
        password="super-secret-password",
        name="Tixora Admin",
    )

    assert admin.role == UserRole.ADMIN
    assert admin.email == "seedadmin@example.com"
    assert admin.name == "Tixora Admin"
    assert verify_password("super-secret-password", admin.password_hash)

    second = seed_admin(
        db=db_session,
        email="seedadmin@example.com",
        password="super-secret-password",
        name="Tixora Admin",
    )

    assert second.id == admin.id
    count = db_session.execute(
        select(func.count()).select_from(User).where(User.email == "seedadmin@example.com")
    ).scalar_one()
    assert count == 1


def test_seed_admin_command_seeds_sample_events_idempotently(
    db_session: Session,
    test_engine: Engine,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    email = f"sample-seed-{uuid4().hex}@example.com"
    sample_codes = {
        "DEMO-CONCERT-001",
        "DEMO-CONFERENCE-001",
        "DEMO-SPORTS-001",
        "DEMO-THEATRE-001",
    }
    monkeypatch.setenv("ADMIN_EMAIL", email)
    monkeypatch.setenv("ADMIN_PASSWORD", "test-only-password")
    monkeypatch.setenv("ADMIN_NAME", "Demo Admin")

    try:
        seed_admin_script.main()
        seed_admin_script.main()

        events = db_session.execute(
            select(Event).where(Event.event_code.in_(sample_codes))
        ).scalars()
        seeded_events = list(events)
        assert {event.event_code for event in seeded_events} == sample_codes
        assert all(event.starts_at > datetime.now(UTC) for event in seeded_events)
    finally:
        with Session(test_engine) as cleanup_session:
            cleanup_session.execute(
                delete(Event).where(Event.event_code.in_(sample_codes))
            )
            cleanup_session.execute(delete(User).where(User.email == email))
            cleanup_session.commit()
