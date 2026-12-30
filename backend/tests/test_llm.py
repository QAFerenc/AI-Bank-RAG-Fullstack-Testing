from unittest.mock import patch

import pytest

from backend import llm


@pytest.fixture
def generate(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "mock")
    monkeypatch.setenv("GEMINI_MODEL", "test-model")
    with patch.object(llm.genai, "Client") as client:
        yield client.return_value.__enter__.return_value.models.generate_content


def test_prompt_and_model(generate):
    generate.return_value.text = "Fact."
    assert llm.generate_answer("Question?", "Fact.") == "Fact."
    args = generate.call_args.kwargs
    assert args["model"] == "test-model"
    assert "Context:\nFact.\n\nQuestion:\nQuestion?" in args["contents"]
    assert "only the context" in args["contents"]
    assert "Insufficient information." in args["contents"]


def test_invented_answer(generate):
    generate.return_value.text = "The fee is EUR 99."
    assert llm.generate_answer("Fee?", "The fee is EUR 5.") == llm.INSUFFICIENT


def test_timeout(generate):
    generate.side_effect = TimeoutError
    with pytest.raises(llm.LLMError):
        llm.generate_answer("Question?", "Fact.")


def test_empty_response(generate):
    generate.return_value.text = None
    with pytest.raises(llm.LLMError):
        llm.generate_answer("Question?", "Fact.")


def test_missing_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    with pytest.raises(llm.LLMError):
        llm.generate_answer("Question?", "Fact.")
