from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.security import create_access_token, hash_password, verify_password
from app.exceptions import ConflictError, UnauthorizedError
from app.models.user import User, UserRole
from app.repositories.user_repo import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest


class AuthService:
    """Business logic for authentication and registration."""

    def __init__(
        self,
        db: Session,
        user_repo: UserRepository,
        clock: Clock,
        bcrypt_rounds: int = 12,
        jwt_secret: str = "",
        jwt_algorithm: str = "HS256",
        access_token_expire_minutes: int = 1440,
    ) -> None:
        self._db = db
        self._user_repo = user_repo
        self._clock = clock
        self._bcrypt_rounds = bcrypt_rounds
        self._jwt_secret = jwt_secret
        self._jwt_algorithm = jwt_algorithm
        self._access_token_expire_minutes = access_token_expire_minutes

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

    def login(self, data: LoginRequest) -> tuple[str, User]:
        """Authenticate a user and return an access token and user model."""
        user = self._user_repo.get_by_email(data.email)
        if user is None or not verify_password(data.password, user.password_hash):
            raise UnauthorizedError("Invalid email or password", code="INVALID_CREDENTIALS")
        token = create_access_token(
            subject=str(user.id),
            now=self._clock.now(),
            expires_minutes=self._access_token_expire_minutes,
            secret=self._jwt_secret,
            algorithm=self._jwt_algorithm,
        )
        return token, user
