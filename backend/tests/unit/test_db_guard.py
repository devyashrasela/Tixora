import pytest

from app.core.config import assert_test_database_url


@pytest.mark.parametrize(
    "bad_url",
    [
        "postgresql+psycopg://user:pass@host/tixora_dev",
        "postgresql+psycopg://user:pass@host/tixora_prod?sslmode=require",
        "postgresql+psycopg://user:pass@host/",
    ],
)
def test_guard_refuses_non_test_database(bad_url: str) -> None:
    with pytest.raises(ValueError, match="_test"):
        assert_test_database_url(bad_url)


def test_guard_allows_test_database() -> None:
    assert_test_database_url("postgresql+psycopg://user:pass@host/tixora_test?sslmode=require")
