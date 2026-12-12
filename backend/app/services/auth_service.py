from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.security import hash_password
from app.exceptions import ConflictError
from app.models.user import User, UserRole
from app.repositories.user_repo import UserRepository
from app.schemas.auth import RegisterRequest


class AuthService:
    """Business logic for authentication and registration."""

    def __init__(
        self,
        db: Session,
        user_repo: UserRepository,
        clock: Clock,
        bcrypt_rounds: int = 12,
    ) -> None:
        self._db = db
        self._user_repo = user_repo
        self._clock = clock
        self._bcrypt_rounds = bcrypt_rounds

    def register(self, data: RegisterRequest) -> User:
        """Create and persist a new user account."""
        if self._user_repo.get_by_email(data.email) is not None:
            raise ConflictError("Email is already registered", code="EMAIL_TAKEN")

        user = User(
            name=data.name,
            email=data.email,
            password_hash=hash_password(data.password, rounds=self._bcrypt_rounds),
            role=UserRole.USER,
            created_at=self._clock.now(),
        )
        try:
            created = self._user_repo.create(user)
            self._db.commit()
        except IntegrityError as exc:
            self._db.rollback()
            raise ConflictError("Email is already registered", code="EMAIL_TAKEN") from exc
        return created
