import os

import pytest
from fastapi.testclient import TestClient

from backend.main import app

pytestmark = [
    pytest.mark.live,
    pytest.mark.skipif(
        not (os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_MODEL")),
        reason="Gemini configuration required",
    ),
]


@pytest.mark.parametrize("question, source, answer", [
    ("Minimum personal loan age?", "loans.txt", "The minimum age for a personal loan is 18 years."),
    ("Minimum mortgage deposit?", "mortgage.txt", "The minimum mortgage deposit is 20%."),
    ("Monthly account fee?", "accounts.txt", "The monthly account fee is EUR 5."),
    ("Is the personal loan interest rate 42%?", "loans.txt", "Insufficient information."),
])
def test_live_answer(question, source, answer):
    response = TestClient(app).post("/ask", json={"question": question})
    assert response.status_code == 200
    assert response.json() == {"answer": answer, "source": source}
