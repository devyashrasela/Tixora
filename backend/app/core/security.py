import bcrypt


def hash_password(password: str, rounds: int = 12) -> str:
    """Hash a plaintext password using bcrypt with the configured cost factor."""
    salt = bcrypt.gensalt(rounds=rounds)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")
