import os
import uuid
from collections.abc import Callable, Generator
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from dotenv import load_dotenv
from fastapi.testclient import TestClient
from sqlalchemy import Connection, Engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import assert_test_database_url, get_settings, normalize_database_url
from app.core.security import create_access_token, hash_password
from app.models.event import Event, EventCategory
from app.models.user import User, UserRole

load_dotenv()

_test_url = os.getenv("TEST_DATABASE_URL", "")
if _test_url:
    _normalized_test_url = normalize_database_url(_test_url)
    assert_test_database_url(_normalized_test_url)
    os.environ["DATABASE_URL"] = _normalized_test_url

os.environ.setdefault("BCRYPT_ROUNDS", "4")
os.environ.setdefault("JWT_SECRET", "test-secret-key-for-tixora-tests-only")

from app.core.database import build_engine, get_db  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def test_engine() -> Generator[Engine, None, None]:
    if not _test_url:
        raise RuntimeError("TEST_DATABASE_URL must be set to run database tests.")
    alembic_ini = Path(__file__).resolve().parents[1] / "alembic.ini"
    command.upgrade(Config(str(alembic_ini)), "head")
    eng = build_engine(_normalized_test_url, pool_size=12, max_overflow=10)
    try:
        yield eng
    finally:
        eng.dispose()


@pytest.fixture()
def db_session(test_engine: Engine) -> Generator[Session, None, None]:
    connection: Connection = test_engine.connect()
    transaction = connection.begin()
    testing_session_local = sessionmaker(
        bind=connection,
        autoflush=False,
        autocommit=False,
        join_transaction_mode="create_savepoint",
    )
    session = testing_session_local()
    try:
        yield session
    finally:
        session.close()
        if transaction.is_active:
            transaction.rollback()
        connection.close()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture()
def user_factory(db_session: Session) -> Callable[..., User]:
    def _create_user(
        *,
        name: str = "Test User",
        email: str | None = None,
        password: str = "password123",
        role: UserRole = UserRole.USER,
    ) -> User:
        user = User(
            name=name,
            email=(email or f"user-{uuid.uuid4().hex[:8]}@example.com").strip().lower(),
            password_hash=hash_password(password, rounds=4),
            role=role,
            created_at=datetime.now(UTC),
        )
        db_session.add(user)
        db_session.commit()
        db_session.refresh(user)
        return user

    return _create_user


def _make_token_for(user: User) -> str:
    settings = get_settings()
    return create_access_token(
        subject=str(user.id),
        now=datetime.now(UTC),
        expires_minutes=settings.access_token_expire_minutes,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


@pytest.fixture()
def user_token(user_factory: Callable[..., User]) -> str:
    user = user_factory(role=UserRole.USER)
    return _make_token_for(user)


@pytest.fixture()
def admin_token(user_factory: Callable[..., User]) -> str:
    admin = user_factory(role=UserRole.ADMIN)
    return _make_token_for(admin)


@pytest.fixture()
def event_factory(db_session: Session) -> Callable[..., Event]:
    def _create_event(
        *,
        event_code: str | None = None,
        name: str = "Sample Event",
        venue: str = "Main Hall",
        category: EventCategory = EventCategory.CONCERT,
        starts_at: datetime | None = None,
        ticket_price: Decimal = Decimal("50.00"),
        seats_available: int = 100,
    ) -> Event:
        now = datetime.now(UTC)
        event = Event(
            event_code=(event_code or f"EVT-{uuid.uuid4().hex[:6]}").upper(),
            name=name,
            venue=venue,
            category=category,
            starts_at=starts_at or (now + timedelta(days=5)),
            ticket_price=ticket_price,
            seats_available=seats_available,
            created_at=now,
            updated_at=now,
        )
        db_session.add(event)
        db_session.commit()
        db_session.refresh(event)
        return event

    return _create_event
