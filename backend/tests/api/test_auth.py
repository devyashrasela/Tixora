import os

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


def test_user_can_register_with_valid_payload(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "alice@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Alice"
    assert body["email"] == "alice@example.com"
    assert body["role"] == "user"
    assert "id" in body
    assert "password" not in body
    assert "password_hash" not in body


def test_invalid_register_payload_returns_uniform_error_shape(client: TestClient) -> None:
    response = client.post("/api/auth/register", json={})

    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "VALIDATION_ERROR"
    assert isinstance(body["detail"], str)
    assert len(body["detail"]) > 0


def test_register_normalizes_email(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "  Alice.Smith@Example.COM ",
            "password": "password123",
        },
    )

    assert response.status_code == 201
    assert response.json()["email"] == "alice.smith@example.com"


@pytest.mark.parametrize(
    "payload",
    [
        {"name": "Alice", "email": "not-an-email", "password": "password123"},
        {"name": "Alice", "email": "alice@example.com", "password": "short"},
    ],
)
def test_register_rejects_invalid_email_and_short_password(
    client: TestClient, payload: dict[str, str]
) -> None:
    response = client.post("/api/auth/register", json=payload)

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_register_stores_bcrypt_hashed_password(
    client: TestClient, db_session: Session
) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice",
            "email": "hashed@example.com",
            "password": "mysecretpassword",
        },
    )
    assert response.status_code == 201

    user = db_session.execute(
        select(User).where(User.email == "hashed@example.com")
    ).scalar_one()
    assert user.password_hash != "mysecretpassword"
    assert user.password_hash.startswith("$2b$")


def test_register_duplicate_email_returns_409(client: TestClient) -> None:
    payload = {"name": "Alice", "email": "dup@example.com", "password": "password123"}
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/auth/register", json=payload)
    assert second.status_code == 409
    assert second.json()["code"] == "EMAIL_TAKEN"


def test_register_always_assigns_user_role(client: TestClient) -> None:
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Mallory",
            "email": "mallory@example.com",
            "password": "password123",
            "role": "admin",
        },
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"


@pytest.mark.parametrize("password", ["a" * 73, "é" * 37])
def test_register_rejects_password_over_72_bytes(
    client: TestClient, password: str
) -> None:
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "longpw@example.com", "password": password},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_login_returns_jwt_with_only_sub_and_exp(client: TestClient) -> None:
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Bob",
            "email": "bob@example.com",
            "password": "password123",
        },
    )
    assert reg.status_code == 201
    user_id = reg.json()["id"]

    response = client.post(
        "/api/auth/login",
        json={"email": "  BOB@Example.com ", "password": "password123"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["id"] == user_id
    assert body["user"]["email"] == "bob@example.com"

    claims = jwt.decode(
        body["access_token"],
        os.environ["JWT_SECRET"],
        algorithms=["HS256"],
    )
    assert set(claims.keys()) == {"sub", "exp"}
    assert claims["sub"] == user_id


def test_login_returns_identical_401_for_unknown_email_and_wrong_password(
    client: TestClient,
) -> None:
    reg = client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob2@example.com", "password": "password123"},
    )
    assert reg.status_code == 201

    unknown = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "password123"},
    )
    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "bob2@example.com", "password": "wrongpassword"},
    )

    assert unknown.status_code == 401
    assert wrong_pw.status_code == 401
    assert unknown.json() == wrong_pw.json()
    assert unknown.json()["code"] == "INVALID_CREDENTIALS"
