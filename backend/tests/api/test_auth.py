from fastapi.testclient import TestClient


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
