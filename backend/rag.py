import json
import re
from pathlib import Path
from typing import NamedTuple

DOCUMENTS = Path(__file__).with_name("documents")
KEYWORDS = {
    "mortgage.txt": {"mortgage", "mortgages", "deposit", "downpayment"},
    "loans.txt": {"loan", "loans", "borrow", "borrowing", "lend", "lending", "borrower"},
    "accounts.txt": {"account", "accounts", "fee", "fees", "checking", "acct", "maintenance"},
}

SERVICES = json.loads((DOCUMENTS / "services.json").read_text(encoding="utf-8"))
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


def retrieve(question: str) -> Document | None:
    q = question.casefold().replace("-", " ")
    q = re.sub(r"\b(?:(?:home|housing|house) loans?|down payment|put down|money down|buy a house)\b", "mortgage", q)
    q = re.sub(r"\bpersonal (?:credit|financing|finance)\b", "loan", q)
    if re.search(r"\b(standing orders?|direct debits?|paper statements?|deposit cash|cash deposits?|standard accounts?|bank accounts?)\b", q):
        return Document("accounts.txt", (DOCUMENTS / "accounts.txt").read_text(encoding="utf-8").strip())
    words = set(re.findall(r"\w+", q))
    scores = {name: len(words & keys) for name, keys in KEYWORDS.items()}
    best = max(scores, key=scores.get)
    if not scores[best]:
        return None
    return Document(best, (DOCUMENTS / best).read_text(encoding="utf-8").strip())
