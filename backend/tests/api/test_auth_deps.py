from datetime import UTC, datetime, timedelta

from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.api.deps import get_clock, get_current_user, require_admin
from app.core.clock import FixedClock
from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import create_access_token
from app.exceptions import AppError
from app.main import app_error_handler
from app.models.user import User


def _build_throwaway_app(db_session: Session) -> FastAPI:
    throwaway = FastAPI()
    throwaway.add_exception_handler(AppError, app_error_handler)
    throwaway.dependency_overrides[get_db] = lambda: db_session

    @throwaway.get("/_test/protected")
    def _protected(user: User = Depends(get_current_user)) -> dict[str, str]:
        return {"id": str(user.id), "role": str(user.role)}

    @throwaway.get("/_test/admin")
    def _admin(user: User = Depends(require_admin)) -> dict[str, str]:
        return {"id": str(user.id), "role": str(user.role)}

    return throwaway


def test_missing_token_returns_401_not_authenticated(db_session: Session) -> None:
    throwaway = _build_throwaway_app(db_session)
    client = TestClient(throwaway)

    response = client.get("/_test/protected")

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_malformed_or_tampered_token_returns_401_not_authenticated(
    db_session: Session,
) -> None:
    throwaway = _build_throwaway_app(db_session)
    client = TestClient(throwaway)

    response = client.get(
        "/_test/protected",
        headers={"Authorization": "Bearer not.a.valid.jwt"},
    )

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_expired_token_per_clock_returns_401_not_authenticated(
    db_session: Session,
) -> None:
    issued_at = datetime(2026, 12, 12, 12, 0, tzinfo=UTC)
    clock = FixedClock(issued_at)
    settings = get_settings()
    token = create_access_token(
        subject="00000000-0000-0000-0000-000000000001",
        now=issued_at,
        expires_minutes=15,
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    clock.advance(timedelta(minutes=16))

    throwaway = _build_throwaway_app(db_session)
    throwaway.dependency_overrides[get_clock] = lambda: clock
    client = TestClient(throwaway)

    response = client.get(
        "/_test/protected",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401
    assert response.json()["code"] == "NOT_AUTHENTICATED"


def test_non_admin_returns_403_forbidden(
    db_session: Session, user_token: str
) -> None:
    throwaway = _build_throwaway_app(db_session)
    client = TestClient(throwaway)

    response = client.get(
        "/_test/admin",
        headers={"Authorization": f"Bearer {user_token}"},
    )

    assert response.status_code == 403
    assert response.json()["code"] == "FORBIDDEN"
