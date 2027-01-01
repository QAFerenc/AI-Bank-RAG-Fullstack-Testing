import re
from typing import NamedTuple

from .semantic import CONFIG, DOCUMENTS, SERVICES, search

RATES = re.compile(r"\b(interest|rates?|apr|apy|aer|yield|emi|monthly (?:re)?payments?|monthly instal{1,2}ments?)\b")


def service_answers(question: str) -> list[str]:
    q = question.casefold().replace("’", "'").replace("-", " ")
    if re.search(r"\b(credit card|international|overseas|foreign|car loan|student loan|business)\b", q):
        return []
    return [
        entry["answer"] for entry in SERVICES
        if all(re.search(r"\b(?:" + entry[key] + r")\b", q) for key in ("subject", "intent"))
    ]


class Document(NamedTuple):
    source: str
    context: str


def rule_document(question: str) -> Document | None:
    """Full product rules are needed only for deterministic policy checks."""
    q = question.casefold().replace("-", " ")
    q = re.sub(r"\b(?:(?:home|housing|house) loans?|down payment|put down|money down|buy a house)\b", "mortgage", q)
    q = re.sub(r"\bpersonal (?:credit|financing|finance)\b", "loan", q)
    if re.search(r"\b(standing orders?|direct debits?|paper statements?|deposit cash|cash deposits?|standard accounts?|bank accounts?)\b", q):
        return Document("accounts.txt", (DOCUMENTS / "accounts.txt").read_text(encoding="utf-8").strip())
    if re.search(r"\bmortgages?\b", q):
        source = "mortgage.txt"
    elif re.search(r"\b(loans?|borrow|borrowing|lend|lending|borrower)\b", q):
        source = "loans.txt"
    elif re.search(r"\b(accounts?|fees?|checking|acct|maintenance)\b", q):
        source = "accounts.txt"
    elif re.search(r"\b(deposit|downpayment)\b", q):
        source = "mortgage.txt"
    else:
        return None
    return Document(source, (DOCUMENTS / source).read_text(encoding="utf-8").strip())


def retrieve(question: str, *, require_margin: bool = False) -> Document | None:
    """Retrieve at most four relevant passages from the highest-ranked source."""
    if RATES.search(question.casefold()) or re.search(CONFIG["unsupported"], question, re.I):
        return None
    hits = search(question)
    if not hits or hits[0].score < CONFIG["threshold"]:
        return None
    best = hits[0]
    if require_margin and len(hits) > 1 and best.score - hits[1].score < CONFIG["margin"]:
        return None
    context = "\n".join(h.text for h in hits if h.source == best.source and h.score >= best.score - .22)
    return Document(best.source, context)
