import logging
from collections.abc import Callable

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field

from .llm import INSUFFICIENT, LLMError, generate_answer
from .rag import retrieve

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

    @app.post("/ask")
    def ask(body: Question) -> Answer:
        document = retrieve(body.question)
        if not document:
            return Answer(answer=INSUFFICIENT, source=None)
        logger.info("Retrieved %s", document.source)
        try:
            answer = provider(body.question, document.context)
        except LLMError:
            logger.warning("Answer provider unavailable")
            raise HTTPException(502, "Answer service unavailable.") from None
        return Answer(answer=answer, source=document.source)

    return app


app = create_app()
