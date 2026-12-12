from uuid import UUID

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.clock import Clock, SystemClock
from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import decode_access_token
from app.exceptions import ForbiddenError, UnauthorizedError
from app.models.user import User, UserRole
from app.repositories.booking_repo import BookingRepository
from app.repositories.event_repo import EventRepository
from app.repositories.user_repo import UserRepository
from app.services.auth_service import AuthService
from app.services.booking_service import BookingService
from app.services.event_service import EventService

_bearer_scheme = HTTPBearer(auto_error=False)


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


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
    user_repo: UserRepository = Depends(get_user_repo),
    clock: Clock = Depends(get_clock),
) -> User:
    """Validate Bearer JWT and load the current User (and role) from the database."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Not authenticated", code="NOT_AUTHENTICATED")

    settings = get_settings()
    try:
        subject = decode_access_token(
            credentials.credentials,
            now=clock.now(),
            secret=settings.jwt_secret,
            algorithm=settings.jwt_algorithm,
        )
        user_id = UUID(subject)
    except (jwt.PyJWTError, ValueError) as exc:
        raise UnauthorizedError("Invalid or expired token", code="NOT_AUTHENTICATED") from exc

    user = user_repo.get_by_id(user_id)
    if user is None:
        raise UnauthorizedError("User not found", code="NOT_AUTHENTICATED")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    """Ensure the authenticated user has admin role."""
    if user.role != UserRole.ADMIN:
        raise ForbiddenError("Admin access required", code="FORBIDDEN")
    return user


def get_event_repo(db: Session = Depends(get_db)) -> EventRepository:
    """Provide an EventRepository bound to the request session."""
    return EventRepository(db)


def get_booking_repo(db: Session = Depends(get_db)) -> BookingRepository:
    """Provide a BookingRepository bound to the request session."""
    return BookingRepository(db)


def get_event_service(
    db: Session = Depends(get_db),
    event_repo: EventRepository = Depends(get_event_repo),
    booking_repo: BookingRepository = Depends(get_booking_repo),
    clock: Clock = Depends(get_clock),
) -> EventService:
    """Provide an EventService instance."""
    return EventService(
        db=db,
        event_repo=event_repo,
        booking_repo=booking_repo,
        clock=clock,
    )


def get_booking_service(
    db: Session = Depends(get_db),
    event_repo: EventRepository = Depends(get_event_repo),
    booking_repo: BookingRepository = Depends(get_booking_repo),
    clock: Clock = Depends(get_clock),
) -> BookingService:
    """Provide a BookingService instance."""
    return BookingService(
        db=db,
        event_repo=event_repo,
        booking_repo=booking_repo,
        clock=clock,
    )
