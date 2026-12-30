"""Local smoke server. Only the Playwright configuration starts this app."""

from backend.llm import INSUFFICIENT
from backend.main import create_app


def deterministic_answer(question: str, context: str) -> str:
    if question == "What is the minimum mortgage deposit?":
        return next((line for line in context.splitlines() if "deposit" in line), INSUFFICIENT)
    return INSUFFICIENT


app = create_app(deterministic_answer)
