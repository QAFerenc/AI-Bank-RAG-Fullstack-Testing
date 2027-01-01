import logging
import os
import re
from collections.abc import Callable

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from .llm import INSUFFICIENT, LLMError, generate_answer
from .rag import RATES, retrieve, rule_document, service_answers
from .policy import policy_answer
from .semantic import search

logger = logging.getLogger(__name__)
GENERAL_AGE = re.compile(
    r"(?:(?:(?:what(?: is|'s)|what about|tell me) (?:the )?)?min(?:imum)? age(?: requirement)?"
    r"|how old (?:do i (?:have|need) to|must i) be)(?: please)?[?!.;]*"
)


class Question(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    question: str = Field(min_length=1, max_length=1000)


class Answer(BaseModel):
    answer: str
    source: str | None


def create_app(provider: Callable[[str, str], str] = generate_answer) -> FastAPI:
    app = FastAPI(title="AI Banking Assistant")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_methods=["POST", "GET"],
        allow_headers=["Content-Type"],
    )

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.post("/search")
    def ranked_passages(body: Question):
        """Inspect raw nearest passages, including weak matches, without calling Gemini."""
        return {"matches": [hit._asdict() for hit in search(body.question)]}

    def answer_one(question: str, previous: str | None) -> Answer:
        normalized = " ".join(question.casefold().replace("’", "'").split())
        if GENERAL_AGE.fullmatch(normalized):
            if previous and previous != "loans.txt":
                return Answer(answer=INSUFFICIENT, source=previous)
            loans = rule_document("personal loan")
            rule = next(line for line in loans.context.splitlines() if "minimum age" in line)
            if not previous:
                rule += " The documents do not specify a minimum age for other banking products."
            return Answer(answer=rule, source=loans.source)
        services = service_answers(question)
        document = rule_document(question)
        if RATES.search(question.casefold()) and not any(s.startswith("APR means") for s in services):
            return Answer(answer=INSUFFICIENT, source=document.source if document else None)
        if document:
            policy = policy_answer(question, document)
            if policy:
                return Answer(answer=policy, source=document.source)
        if services:
            return Answer(answer="\n".join(services), source="services.json")
        # A local extractive answer needs a clear winner. Gemini can choose among
        # several related passages when configured, even if the top scores are close.
        local = provider is generate_answer and not (os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_MODEL"))
        document = retrieve(question, require_margin=local)
        if not document:
            return Answer(answer=INSUFFICIENT, source=None)
        if local:
            return Answer(answer=document.context.splitlines()[0], source=document.source)
        logger.info("Retrieved %s", document.source)
        try:
            answer = provider(question, document.context)
        except LLMError:
            logger.warning("Answer provider unavailable")
            raise HTTPException(502, "Answer service unavailable.") from None
        return Answer(answer=answer, source=document.source)

    @app.post("/ask")
    def ask(body: Question) -> Answer:
        parts = re.split(r"(?<=[?;])\s+|\s+and\s+(?=what\b|how\b|can\b|does\b|is\b)", body.question, flags=re.I)
        if len(parts) > 5:
            raise HTTPException(422, "Ask up to five questions at once.")
        if len(parts) == 2 and not rule_document(parts[0]) and re.search(r"\b(i am|i'm|i’m|aged?|years? old|yo|retired|pension|income|salary)\b", parts[0], re.I):
            parts = [body.question]
        results: list[Answer] = []
        for part in parts:
            results.append(answer_one(part, results[-1].source if results else None))
        return Answer(
            answer="\n".join(dict.fromkeys(r.answer for r in results)),
            source=", ".join(dict.fromkeys(r.source for r in results if r.source)) or None,
        )

    return app


app = create_app()
