from functools import lru_cache
from urllib.parse import urlparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def normalize_database_url(url: str) -> str:
    """Normalize a PostgreSQL URL to use the psycopg3 driver."""
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    return url


def assert_test_database_url(url: str) -> None:
    """Refuse to run tests unless the target database name ends with '_test'."""
    db_name = urlparse(url).path.lstrip("/")
    if not db_name.endswith("_test"):
        raise ValueError(
            f"Refusing to run tests against database {db_name!r}; name must end with '_test'."
        )


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = ""
    test_database_url: str = ""
    allowed_origins: str = "http://localhost:5173"
    bcrypt_rounds: int = 12
    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    @field_validator("database_url", "test_database_url", mode="before")
    @classmethod
    def _normalize_urls(cls, value: str) -> str:
        return normalize_database_url(value) if value else value


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
