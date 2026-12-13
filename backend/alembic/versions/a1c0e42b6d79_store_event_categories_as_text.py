"""store event categories as free-form text

Revision ID: a1c0e42b6d79
Revises: 9eec4c8b9b37
"""
from typing import Sequence, Union

from alembic import op


revision: str = "a1c0e42b6d79"
down_revision: Union[str, Sequence[str], None] = "9eec4c8b9b37"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        "ALTER TABLE events ALTER COLUMN category TYPE VARCHAR(50) "
        "USING category::text"
    )
    op.execute("DROP TYPE event_category")


def downgrade() -> None:
    op.execute(
        "CREATE TYPE event_category AS ENUM "
        "('concert', 'conference', 'sports', 'theatre')"
    )
    op.execute(
        "ALTER TABLE events ALTER COLUMN category TYPE event_category "
        "USING category::event_category"
    )
