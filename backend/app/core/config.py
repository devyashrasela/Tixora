def normalize_database_url(url: str) -> str:
    """Normalize a PostgreSQL URL to use the psycopg3 driver."""
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url
