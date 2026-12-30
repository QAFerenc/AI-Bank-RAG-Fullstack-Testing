import re
from pathlib import Path
from typing import NamedTuple

DOCUMENTS = Path(__file__).with_name("documents")
KEYWORDS = {
    "mortgage.txt": {"mortgage", "mortgages", "deposit"},
    "loans.txt": {"loan", "loans", "borrow"},
    "accounts.txt": {"account", "accounts", "fee", "fees"},
}


class Document(NamedTuple):
    source: str
    context: str


def retrieve(question: str) -> Document | None:
    words = set(re.findall(r"\w+", question.casefold()))
    scores = {name: len(words & keys) for name, keys in KEYWORDS.items()}
    best = max(scores, key=scores.get)
    if not scores[best]:
        return None
    return Document(best, (DOCUMENTS / best).read_text(encoding="utf-8").strip())
