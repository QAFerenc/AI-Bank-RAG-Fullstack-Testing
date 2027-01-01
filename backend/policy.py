"""Read fictional product rules directly for questions that need comparisons."""
import json
import re

from .rag import DOCUMENTS, Document

TOPICS = json.loads((DOCUMENTS / "topics.json").read_text(encoding="utf-8"))
SMALL = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
WORDS = {word: str(n) for n, word in enumerate(SMALL)}
WORDS.update({word: str(n * 10) for n, word in enumerate(TENS, 2)})


def normalize(q: str) -> str:
    q = q.casefold().replace("’", "'").replace("-", " ")
    q = re.sub(r"\b[a-z]+\b", lambda m: WORDS.get(m[0], m[0]), q)
    q = re.sub(r"\b([2-9])0 ([1-9])\b", r"\1\2", q)
    q = re.sub(r"(?<=\d),(?=\d{3}\b)", "", q)
    q = re.sub(r"\b(\d+) *(?:k|thousand|grand)\b", r"\g<1>000", q)
    return re.sub(r"\b(?:eur|euros?)\b", "€", q)


def policy_answer(question: str, document: Document) -> str | None:
    q = normalize(question)
    if re.search(r"\b(credit card|international|overseas|foreign|car|student|business|auto|savings accounts?)\b", q):
        return None
    lines = document.context.splitlines()

    def fact(prefix: str) -> str:
        return next(line for line in lines if line.startswith(prefix))

    def limit(prefix: str) -> int:
        return int(re.search(r"\d+", fact(prefix).replace(",", ""))[0])

    product = document.source.removesuffix(".txt")
    answers = [fact(rule["start"]) for rule in TOPICS[product]
               if re.search(r"\b(?:" + rule["pattern"] + r")\b", q)]
    if product != "loans":
        return "\n".join(answers) or None

    age = (re.search(r"\b(\d{1,3})\s*(?:years? old|yrs? old|y[./\s]?o)\b", q)
           or re.search(r"\b(?:i am|i'm|im|aged?|at|he is|she is|my age is|age of|turned|turning|son is|daughter is) (\d{1,3})\b(?!\s*(?:months?|%|€))", q)
           or re.match(r"(\d{1,2})[,.!?]", q))
    minimum_age = limit("The minimum age")
    income = fact("The minimum verified")
    approval = fact("Approval is not guaranteed")
    failures = []
    if age:
        if int(age[1]) < minimum_age:
            failures.append(fact("The minimum age"))
        else:
            answers.extend([f"At {age[1]}, the applicant meets the minimum age of {minimum_age}.",
                            fact("There is no maximum age")])
    pay = re.search(r"\b(?:earn|income|salary|pension|wages)(?: is| of)?\s*€?\s*(\d+(?:\.\d+)?)", q)
    if pay and not re.search(r"gross|annual|weekly|daily|per year|a year|[$£¥]|dollars|pounds", q):
        if float(pay[1]) < limit("The minimum verified"):
            failures.append("If this is net monthly income, it is below the minimum. " + income)
        else:
            answers.append("If this is net monthly income, it meets the income requirement.")
    amount = re.search(r"\b(?:borrow|loan of|loan for|loan amount of)\s*€?\s*(\d+(?:\.\d+)?)\b(?!\s*(?:years?|months?|%))", q)
    term = re.search(r"\b(\d+)\s*(months?|years?|yrs?|mo)\b(?! old)", q)
    if amount and not re.search(r"[$£¥]|dollars|pounds|hundred|million", q):
        if float(amount[1]) < limit("The minimum personal loan amount"):
            failures.append(fact("The minimum personal loan amount"))
        elif float(amount[1]) > limit("The maximum personal loan amount"):
            failures.append(fact("The maximum personal loan amount"))
        else:
            answers.append("The amount is within the personal loan limits.")
    if term and not (age and age.start(1) == term.start(1)):
        months = int(term[1]) * (12 if term[2].startswith("y") else 1)
        if months < limit("The minimum personal loan term"):
            failures.append(fact("The minimum personal loan term"))
        elif months > limit("The maximum repayment"):
            failures.append(fact("The maximum repayment"))
        else:
            answers.append("The term is within the personal loan limits.")
    if failures:
        answers = ["No, under the stated conditions.", *failures, *answers]
    elif age and not pay and not answers[2:] and not amount and not term:
        return (f"Yes, you can apply for a personal loan.\nAt {age[1]}, you meet the minimum age of {minimum_age}. "
                f"Test Bank has no maximum age.\nTo qualify, you need at least €{limit('The minimum verified'):,} "
                "in net monthly income and a credit and affordability check.")
    elif age:
        answers.insert(0, "Yes, you can apply based on age.")
    if age or pay or amount or term or re.search(r"\b(retired|pension|pensioner|retiree)\b", q):
        answers.extend([income, approval])
    # A failed check can already include the income rule.
    if any(income in line and line != income for line in answers):
        answers = [line for line in answers if line != income]
    return "\n".join(dict.fromkeys(answers)) or None
