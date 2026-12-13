import os
from datetime import timedelta
from decimal import Decimal

from sqlalchemy.orm import Session, sessionmaker

from app.core.clock import SystemClock
from app.core.config import get_settings, normalize_database_url
from app.core.database import build_engine
from app.core.security import hash_password
from app.models.event import Event
from app.models.user import User, UserRole
from app.repositories.event_repo import EventRepository
from app.repositories.user_repo import UserRepository

SAMPLE_EVENTS = (
    (
        "DEMO-CONCERT-001",
        "City Lights Live",
        "Bengaluru Arena",
        "concert",
        Decimal("1499.00"),
        250,
        30,
    ),
    (
        "DEMO-CONFERENCE-001",
        "Tixora Product Summit",
        "Namma Convention Hall",
        "conference",
        Decimal("999.00"),
        180,
        45,
    ),
    (
        "DEMO-SPORTS-001",
        "Central Courts Finals",
        "Central Sports Ground",
        "sports",
        Decimal("499.00"),
        320,
        60,
    ),
    (
        "DEMO-THEATRE-001",
        "An Evening at the Theatre",
        "Ranga Shankara",
        "theatre",
        Decimal("699.00"),
        120,
        75,
    ),
)


def seed_admin(
    db: Session,
    email: str,
    password: str,
    name: str = "Admin",
    rounds: int | None = None,
) -> User:
    """Create or return the seeded admin user idempotently."""
    normalized_email = email.strip().lower()
    repo = UserRepository(db)
    existing = repo.get_by_email(normalized_email)
    if existing is not None:
        return existing

    settings = get_settings()
    cost = rounds if rounds is not None else settings.bcrypt_rounds
    user = User(
        name=name.strip(),
        email=normalized_email,
        password_hash=hash_password(password, rounds=cost),
        role=UserRole.ADMIN,
        created_at=SystemClock().now(),
    )
    created = repo.create(user)
    db.commit()
    return created


def seed_sample_events(db: Session) -> int:
    """Create missing sample events without modifying existing records."""
    repo = EventRepository(db)
    now = SystemClock().now()
    created_count = 0

    for (
        event_code,
        name,
        venue,
        category,
        price,
        seats,
        days_until_start,
    ) in SAMPLE_EVENTS:
        if repo.get_by_code(event_code) is not None:
            continue
        repo.create(
            Event(
                event_code=event_code,
                name=name,
                venue=venue,
                category=category,
                starts_at=now + timedelta(days=days_until_start),
                ticket_price=price,
                seats_available=seats,
                created_at=now,
                updated_at=now,
            )
        )
        created_count += 1

    db.commit()
    return created_count


def main() -> None:
    email = os.environ.get("ADMIN_EMAIL", "").strip()
    password = os.environ.get("ADMIN_PASSWORD", "")
    name = os.environ.get("ADMIN_NAME", "Tixora Admin").strip() or "Tixora Admin"
    if not email or not password:
        print("ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin seed.")
        return

    settings = get_settings()
    url = normalize_database_url(settings.database_url)
    engine = build_engine(url)
    SessionFactory = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    try:
        with SessionFactory() as db:
            admin = seed_admin(db=db, email=email, password=password, name=name)
            print(f"Seeded admin user: {admin.email}")
            print(f"Seeded {seed_sample_events(db)} sample events.")
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
