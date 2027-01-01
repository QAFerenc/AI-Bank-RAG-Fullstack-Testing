import pytest

from backend.rag import retrieve
from backend.policy import TOPICS, DOCUMENTS


def test_policy_references_match_exactly_one_document_line():
    for product, rules in TOPICS.items():
        lines = (DOCUMENTS / f"{product}.txt").read_text(encoding="utf-8").splitlines()
        for rule in rules:
            assert sum(line.startswith(rule["start"]) for line in lines) == 1, rule


@pytest.mark.parametrize("question, source, fact", [
    ("What is the minimum age for a personal loan?", "loans.txt", "18 years"),
    ("How much can I borrow?", "loans.txt", "EUR 25,000"),
    ("LOANS repayment?", "loans.txt", "60 months"),
    ("Mortgage deposit?", "mortgage.txt", "20%"),
    ("Home loan term?", "mortgage.txt", "30 years"),
    ("Down payment?", "mortgage.txt", "20%"),
    ("Personal financing?", "loans.txt", "25,000"),
    ("Checking charges?", "accounts.txt", "EUR 5"),
    ("Mortgage loan repayment period?", "mortgage.txt", "30 years"),
    ("Monthly account fee?", "accounts.txt", "EUR 5"),
    ("Opening a standard ACCOUNT?", "accounts.txt", "is free"),
])
def test_document(question, source, fact):
    document = retrieve(question)
    assert document.source == source
    assert fact in document.context


@pytest.mark.parametrize("question", ["Weather?", "accounting", "", "  "])
def test_no_match(question):
    assert retrieve(question) is None
