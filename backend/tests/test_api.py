import json
from pathlib import Path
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


@pytest.mark.parametrize("case", json.loads(Path(__file__).with_name("policy_cases.json").read_text(encoding="utf-8")))
def test_policy_questions(api, case):
    question, topic, *expected = case
    client, provider = api
    data = client.post("/ask", json={"question": question}).json()
    assert data["source"] == topic + ".txt"
    for phrase in expected:
        assert phrase in data["answer"]
    if "No" in expected:
        assert "Yes, you can apply" not in data["answer"]
    provider.assert_not_called()


@pytest.mark.parametrize("question, expected", [
    ("I lost my debit card", "Freeze card"),
    ("How much cash can I withdraw at an ATM?", "EUR 500"),
    ("How long does a transfer take?", "1 business day"),
    ("How can I reset my password?", "Forgot password"),
    ("What does APR stand for?", "annual percentage rate"),
    ("What is the minimum savings account deposit?", "EUR 100"),
])
def test_services(api, question, expected):
    client, provider = api
    data = client.post("/ask", json={"question": question}).json()
    assert expected in data["answer"]
    assert data["source"] == "services.json"
    provider.assert_not_called()


def test_unknown_rate_and_known_service(api):
    client, provider = api
    data = client.post("/ask", json={"question": "Personal loan APR? How do I get statements?"}).json()
    assert "Insufficient information." in data["answer"]
    assert "PDFs" in data["answer"]
    assert data["source"] == "loans.txt, services.json"
    provider.assert_not_called()


@pytest.mark.parametrize("question", ["What is the minimum age?", "Minimum age?", "How old do I need to be?"])
def test_general_age(api, question):
    client, provider = api
    data = client.post("/ask", json={"question": question}).json()
    assert data["source"] == "loans.txt"
    assert "personal loan is 18 years" in data["answer"]
    assert "other banking products" in data["answer"]
    provider.assert_not_called()


def test_age_after_mortgage(api):
    client, provider = api
    provider.return_value = "The minimum mortgage deposit is 20%."
    data = client.post("/ask", json={"question": "Mortgage deposit? What is the minimum age?"}).json()
    assert data["source"] == "mortgage.txt"
    assert "Insufficient information." in data["answer"]
    assert "18 years" not in data["answer"]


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
