import os

from sqlalchemy.orm import Session, sessionmaker

from app.core.clock import SystemClock
from app.core.config import get_settings, normalize_database_url
from app.core.database import build_engine
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.repositories.user_repo import UserRepository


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
    finally:
        engine.dispose()


if __name__ == "__main__":
    main()
