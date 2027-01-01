"""Reproduce the int8 embedding table with Python 3.12. Run manually, never at startup."""
import hashlib
import json
import struct
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).parent
REVISION = "bf8b056651a2c21b8d2565580b8569da283cab23"
BASE = f"https://huggingface.co/minishlab/potion-base-8M/resolve/{REVISION}/"


def build(weights: bytes, vocabulary: bytes):
    if hashlib.sha256(weights).hexdigest() != "f65d0f325faadc1e121c319e2faa41170d3fa07d8c89abd48ca5358d9a223de2":
        raise ValueError("Unexpected model file")
    offset = 8 + int.from_bytes(weights[:8], "little")
    words = vocabulary.decode("utf-8").splitlines()
    if json.loads(weights[8:offset])["embeddings"]["shape"] != [len(words), 256]:
        raise ValueError("Vocabulary size does not match model")
    # Four-byte aligned UTF-8 vocabulary, then float32 scale + 256 signed bytes per token.
    vocab = "\n".join(words).encode("utf-8")
    output = bytearray(struct.pack("<I", len(vocab)) + vocab + bytes(-len(vocab) % 4))
    for row in struct.iter_unpack("<256f", weights[offset:]):
        scale = max(map(abs, row)) / 127 or 1
        output.extend(struct.pack("<f256b", scale, *(round(x / scale) for x in row)))
    (ROOT / "potion.bin").write_bytes(output)


if __name__ == "__main__":
    build(urlopen(BASE + "model.safetensors", timeout=90).read(),
          urlopen(BASE + "vocab.txt", timeout=30).read())
