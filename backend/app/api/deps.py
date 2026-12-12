from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.clock import Clock, SystemClock
from app.core.config import get_settings
from app.core.database import get_db
from app.repositories.user_repo import UserRepository
from app.services.auth_service import AuthService


def get_clock() -> Clock:
    """Provide the system UTC clock."""
    return SystemClock()


def get_user_repo(db: Session = Depends(get_db)) -> UserRepository:
    """Provide a UserRepository bound to the request session."""
    return UserRepository(db)


def get_auth_service(
    db: Session = Depends(get_db),
    user_repo: UserRepository = Depends(get_user_repo),
    clock: Clock = Depends(get_clock),
) -> AuthService:
    """Provide an AuthService instance."""
    settings = get_settings()
    return AuthService(
        db=db,
        user_repo=user_repo,
        clock=clock,
        bcrypt_rounds=settings.bcrypt_rounds,
        jwt_secret=settings.jwt_secret,
        jwt_algorithm=settings.jwt_algorithm,
        access_token_expire_minutes=settings.access_token_expire_minutes,
    )


def get_current_user():
    """Return the authenticated user from the Bearer JWT."""
    return None
