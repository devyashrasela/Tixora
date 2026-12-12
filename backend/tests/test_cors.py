from fastapi.testclient import TestClient

from app.main import app


def test_allowed_origin_receives_cors_header() -> None:
    client = TestClient(app)

    response = client.get("/health", headers={"Origin": "http://localhost:5173"})

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
