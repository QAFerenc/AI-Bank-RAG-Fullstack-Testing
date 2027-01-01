import json
from pathlib import Path
from unittest.mock import Mock

import pytest
from fastapi.testclient import TestClient

from backend.main import create_app
from backend.semantic import search


CASES = json.loads(Path(__file__).with_name("semantic_cases.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("question, source, phrase", CASES)
def test_semantic_context(question, source, phrase):
    provider = Mock(side_effect=lambda q, context: context.splitlines()[0])
    client = TestClient(create_app(provider))
    payload = {"question": question}
    hits = client.post("/search", json=payload).json()["matches"]
    provider.assert_not_called()
    assert len(hits) == 4
    assert hits[0]["source"] == source
    assert phrase in hits[0]["text"]
    assert hits[0]["score"] > hits[1]["score"]
    response = client.post("/ask", json=payload).json()
    assert response == {"answer": hits[0]["text"], "source": source}
    context = provider.call_args.args[1].splitlines()
    assert 1 <= len(context) <= 4
    assert all(line in [h["text"] for h in hits if h["source"] == source] for line in context)


@pytest.mark.parametrize("question", ["Who won the football match?", "Weather?", "Minimum age for driving?", "???"])
def test_unrelated_questions_skip_generation(question):
    provider = Mock()
    response = TestClient(create_app(provider)).post("/ask", json={"question": question})
    assert response.json() == {"answer": "Insufficient information.", "source": None}
    provider.assert_not_called()


def test_empty_embedding():
    assert search("!!!") == []


def test_local_extract_without_credentials(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    client = TestClient(create_app())
    response = client.post("/ask", json={"question": "My partner and I would like to bank together"})
    assert response.json()["source"] == "accounts.txt"
    assert "two holders" in response.json()["answer"]
    unclear = client.post("/ask", json={"question": "Personal financing?"})
    assert unclear.json()["answer"] == "Insufficient information."
