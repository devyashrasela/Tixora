from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import verify_password
from app.models.user import User, UserRole
from scripts.seed_admin import seed_admin


def test_seed_admin_creates_admin_idempotently(db_session: Session) -> None:
    admin = seed_admin(
        db=db_session,
        email="SeedAdmin@Example.com",
        password="super-secret-password",
        name="Tixora Admin",
    )

    assert admin.role == UserRole.ADMIN
    assert admin.email == "seedadmin@example.com"
    assert admin.name == "Tixora Admin"
    assert verify_password("super-secret-password", admin.password_hash)

    second = seed_admin(
        db=db_session,
        email="seedadmin@example.com",
        password="super-secret-password",
        name="Tixora Admin",
    )

    assert second.id == admin.id
    count = db_session.execute(
        select(func.count()).select_from(User).where(User.email == "seedadmin@example.com")
    ).scalar_one()
    assert count == 1
