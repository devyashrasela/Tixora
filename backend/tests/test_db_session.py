from sqlalchemy import text

from app.core.database import get_db


def test_get_db_executes_select_1() -> None:
    db_gen = get_db()
    db = next(db_gen)
    try:
        assert db is not None
        result = db.execute(text("SELECT 1")).scalar_one()
        assert result == 1
    finally:
        db_gen.close()
