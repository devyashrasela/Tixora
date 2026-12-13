"""expand booking total price precision

Revision ID: b3c1a900d7f4
Revises: a1c0e42b6d79
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b3c1a900d7f4"
down_revision: Union[str, Sequence[str], None] = "a1c0e42b6d79"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        "bookings",
        "total_price",
        existing_type=sa.Numeric(precision=10, scale=2),
        type_=sa.Numeric(precision=20, scale=2),
        existing_nullable=False,
    )


def downgrade() -> None:
    op.alter_column(
        "bookings",
        "total_price",
        existing_type=sa.Numeric(precision=20, scale=2),
        type_=sa.Numeric(precision=10, scale=2),
        existing_nullable=False,
    )
