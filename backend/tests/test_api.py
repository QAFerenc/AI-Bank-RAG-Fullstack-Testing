from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient

from backend.llm import LLMError
from backend.main import create_app


@pytest.fixture
def api():
    provider = Mock()
    return TestClient(create_app(provider)), provider


def test_health(api):
    client, _ = api
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ask(api):
    client, provider = api
    provider.return_value = "The minimum age for a personal loan is 18 years."
    response = client.post("/ask", json={"question": " Loan age? "})
    assert response.status_code == 200
    assert response.json() == {"answer": provider.return_value, "source": "loans.txt"}
    question, context = provider.call_args.args
    assert question == "Loan age?"
    assert provider.return_value in context


@pytest.mark.parametrize("body", [{}, *({"question": q} for q in ["", "  ", None, 1, "x" * 1001])])
def test_invalid_question(api, body):
    client, provider = api
    response = client.post("/ask", json=body)
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", "question"]
    provider.assert_not_called()


def test_unknown(api):
    client, provider = api
    response = client.post("/ask", json={"question": "Weather?"})
    assert response.status_code == 200
    assert response.json() == {"answer": "Insufficient information.", "source": None}
    provider.assert_not_called()


def test_provider_failure(api):
    client, provider = api
    provider.side_effect = LLMError("private details")
    response = client.post("/ask", json={"question": "Mortgage deposit?"})
    assert response.status_code == 502
    assert response.json() == {"detail": "Answer service unavailable."}


def test_local_cors(api):
    client, _ = api
    origin = "http://localhost:5173"
    response = client.options("/ask", headers={
        "Origin": origin, "Access-Control-Request-Method": "POST"
    })
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
