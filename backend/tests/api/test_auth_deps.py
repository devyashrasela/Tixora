from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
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
