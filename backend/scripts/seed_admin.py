from sqlalchemy.orm import Session

from app.models.user import User


def seed_admin(
    db: Session,
    email: str,
    password: str,
    name: str = "Admin",
) -> User:
    """Create or return the seeded admin user idempotently."""
    raise NotImplementedError
