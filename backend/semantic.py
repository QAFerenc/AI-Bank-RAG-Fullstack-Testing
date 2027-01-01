"""Local Model2Vec embeddings and exact cosine retrieval over individual banking rules."""
import json
import math
import re
import struct
from functools import lru_cache
from pathlib import Path
from typing import NamedTuple

ROOT = Path(__file__).parent
DOCUMENTS = ROOT / "documents"
SERVICES = json.loads((DOCUMENTS / "services.json").read_text(encoding="utf-8"))
CONFIG = json.loads((ROOT / "search.json").read_text(encoding="utf-8"))
STOP = set(CONFIG["stop"].split())
MODEL = (ROOT / "model/potion.bin").read_bytes()
SIZE = struct.unpack_from("<I", MODEL)[0]
VOCAB = {word: i for i, word in enumerate(MODEL[4:4 + SIZE].decode().split("\n"))}
START = 4 + SIZE + (-SIZE % 4)
ROW = struct.Struct("<f256b")
if len(MODEL) != START + len(VOCAB) * ROW.size:
    raise ValueError("Invalid embedding table")


class Hit(NamedTuple):
    source: str
    text: str
    score: float


def pieces(word: str) -> list[int]:
    # Greedy WordPiece matching, dropping unrecognized words.
    if len(word) > 100:
        return []
    tokens = []
    start = 0
    while start < len(word):
        for end in range(len(word), start, -1):
            part = ("##" if start else "") + word[start:end]
            if part in VOCAB:
                tokens.append(VOCAB[part])
                start = end
                break
        else:
            return []
    return tokens


def embed(text: str) -> list[float]:
    vector = [0.0] * 256
    for word in re.findall("[a-z]+", text.lower()):
        if word in STOP:
            continue
        for token in pieces(word):
            scale, *coords = ROW.unpack_from(MODEL, START + token * ROW.size)
            for i, value in enumerate(coords):
                vector[i] += value * scale
    length = math.hypot(*vector)
    return [v / length for v in vector] if length else []


@lru_cache(maxsize=1)
def index():
    rows = []
    for source, label in CONFIG["sources"].items():
        lines = ([entry["answer"] for entry in SERVICES] if source == "services.json"
                 else (DOCUMENTS / source).read_text(encoding="utf-8").splitlines())
        for line in lines:
            if line.strip():
                variants = [line, label + " " + line]
                variants.extend(alias for prefix, alias in CONFIG["aliases"].items() if line.startswith(prefix))
                rows.append((source, line, [embed(v) for v in set(variants)]))
    return rows


def search(question: str, k: int = 4) -> list[Hit]:
    query = embed(question)
    if not query:
        return []
    hits = [Hit(source, line, max(math.sumprod(query, v) for v in vectors))
            for source, line, vectors in index()]
    return sorted(hits, key=lambda hit: -hit.score)[:k]
