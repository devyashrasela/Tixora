from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import text

from app.core.database import get_db


def test_alembic_upgrade_head_applies_cleanly() -> None:
    alembic_ini = Path(__file__).resolve().parents[1] / "alembic.ini"
    cfg = Config(str(alembic_ini))

    command.upgrade(cfg, "head")

    db_gen = get_db()
    db = next(db_gen)
    try:
        version_table = db.execute(text("SELECT to_regclass('public.alembic_version')")).scalar_one()
        assert version_table == "alembic_version"
    finally:
        db_gen.close()
