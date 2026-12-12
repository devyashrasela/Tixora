from datetime import datetime, timedelta

import bcrypt
import jwt


def hash_password(password: str, rounds: int = 12) -> str:
    """Hash a plaintext password using bcrypt with the configured cost factor."""
    salt = bcrypt.gensalt(rounds=rounds)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against a stored bcrypt hash."""
    return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))


def create_access_token(
    subject: str,
    now: datetime,
    expires_minutes: int,
    secret: str,
    algorithm: str = "HS256",
) -> str:
    """Create a signed JWT carrying only 'sub' and 'exp'."""
    exp = int((now + timedelta(minutes=expires_minutes)).timestamp())
    payload = {"sub": subject, "exp": exp}
    return jwt.encode(payload, secret, algorithm=algorithm)


def decode_access_token(
    token: str,
    now: datetime,
    secret: str,
    algorithm: str = "HS256",
) -> str:
    """Decode and validate a JWT using the injected clock, returning its 'sub'."""
    payload = jwt.decode(
        token,
        secret,
        algorithms=[algorithm],
        options={"verify_exp": False, "require": ["sub", "exp"]},
    )
    exp = payload["exp"]
    if not isinstance(exp, (int, float)) or int(exp) <= int(now.timestamp()):
        raise jwt.ExpiredSignatureError("Token has expired")
    return str(payload["sub"])
