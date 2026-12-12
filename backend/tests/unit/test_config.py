import pytest

from app.core.config import normalize_database_url


@pytest.mark.parametrize(
    ("raw_url", "expected"),
    [
        (
            "postgresql://user:pass@host/tixora_dev",
            "postgresql+psycopg://user:pass@host/tixora_dev",
        ),
        (
            "postgresql+psycopg://user:pass@host/tixora_dev",
            "postgresql+psycopg://user:pass@host/tixora_dev",
        ),
        (
            "postgresql://user:pass@host/tixora_dev?sslmode=require",
            "postgresql+psycopg://user:pass@host/tixora_dev?sslmode=require",
        ),
    ],
)
def test_normalize_postgresql_url(raw_url: str, expected: str) -> None:
    assert normalize_database_url(raw_url) == expected


@pytest.mark.parametrize(
    ("raw_url", "expected"),
    [
        (
            "postgres://user:pass@host/tixora_dev",
            "postgresql+psycopg://user:pass@host/tixora_dev",
        ),
        (
            "postgresql+psycopg://user:pass@host/tixora_dev",
            "postgresql+psycopg://user:pass@host/tixora_dev",
        ),
        (
            "postgres://user:pass@host/tixora_dev?sslmode=require",
            "postgresql+psycopg://user:pass@host/tixora_dev?sslmode=require",
        ),
    ],
)
def test_normalize_postgres_url(raw_url: str, expected: str) -> None:
    assert normalize_database_url(raw_url) == expected
