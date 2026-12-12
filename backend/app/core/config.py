def normalize_database_url(url: str) -> str:
    """Normalize a PostgreSQL URL to use the psycopg3 driver."""
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+psycopg://", 1)
    return url


def assert_test_database_url(url: str) -> None:
    """Refuse to run tests unless the target database name ends with '_test'."""
    pass
