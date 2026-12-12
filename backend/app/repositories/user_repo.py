from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:
    """Concrete repository for User persistence."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def create(self, user: User) -> User:
        self._db.add(user)
        self._db.flush()
        self._db.refresh(user)
        return user
