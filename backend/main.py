import logging
import re
from collections.abc import Callable

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from .llm import INSUFFICIENT, LLMError, generate_answer
from .rag import RATES, retrieve, service_answers

logger = logging.getLogger(__name__)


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

    def answer_one(question: str) -> Answer:
        services = service_answers(question)
        document = retrieve(question)
        if RATES.search(question.casefold()) and not any(s.startswith("APR means") for s in services):
            return Answer(answer=INSUFFICIENT, source=document.source if document else None)
        if services:
            return Answer(answer="\n".join(services), source="services.json")
        if not document:
            return Answer(answer=INSUFFICIENT, source=None)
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
        results = [answer_one(part) for part in parts]
        return Answer(
            answer="\n".join(dict.fromkeys(r.answer for r in results)),
            source=", ".join(dict.fromkeys(r.source for r in results if r.source)) or None,
        )

    return app


app = create_app()
