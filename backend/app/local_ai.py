from __future__ import annotations

import hashlib
import json
import math
import os
import re
from typing import Any

import httpx


def normalize_whitespace(value: str) -> str:
    return re.sub(r"[ \t]+", " ", value.replace("\r\n", "\n")).strip()


def tokenize(value: str) -> list[str]:
    return [
        token
        for token in re.sub(r"[^a-z0-9\s]", " ", value.lower()).split()
        if len(token) > 2
    ]


def unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))


def cosine_similarity(left: list[float], right: list[float]) -> float:
    if not left or not right or len(left) != len(right):
        return 0.0

    numerator = sum(a * b for a, b in zip(left, right))
    left_norm = math.sqrt(sum(a * a for a in left))
    right_norm = math.sqrt(sum(b * b for b in right))
    if left_norm == 0 or right_norm == 0:
        return 0.0

    return numerator / (left_norm * right_norm)


def hashed_embedding(text: str, dimensions: int = 96) -> list[float]:
    vector = [0.0] * dimensions
    tokens = tokenize(text)
    if not tokens:
        return vector

    for token in tokens:
        digest = hashlib.sha256(token.encode("utf-8")).hexdigest()
        bucket = int(digest[:8], 16) % dimensions
        sign = 1.0 if int(digest[8:10], 16) % 2 == 0 else -1.0
        vector[bucket] += sign

    norm = math.sqrt(sum(value * value for value in vector))
    if norm == 0:
        return vector

    return [value / norm for value in vector]


async def ollama_generate(prompt: str, model_env: str = "OLLAMA_MODEL") -> str | None:
    if os.getenv("OLLAMA_ENABLE", "true").lower() == "false":
        return None

    model = os.getenv(model_env, "qwen2.5:3b")
    base_url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")

    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.post(
                f"{base_url}/api/generate",
                json={"model": model, "prompt": prompt, "stream": False},
            )
            response.raise_for_status()
            data = response.json()
            answer = (data.get("response") or "").strip()
            return answer or None
        except Exception:
            return None


def extract_json_block(raw_text: str) -> dict[str, Any] | None:
    match = re.search(r"\{.*\}", raw_text, re.DOTALL)
    if not match:
        return None

    try:
        parsed = json.loads(match.group(0))
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


async def ollama_generate_json(prompt: str, model_env: str = "OLLAMA_MODEL") -> dict[str, Any] | None:
    response = await ollama_generate(prompt, model_env=model_env)
    if not response:
        return None
    return extract_json_block(response)


async def maybe_embed_text(text: str) -> tuple[list[float], str]:
    if os.getenv("OLLAMA_ENABLE", "true").lower() != "false":
        model = os.getenv(
            "OLLAMA_EMBEDDING_MODEL",
            os.getenv("OLLAMA_MODEL", "qwen2.5:3b"),
        )
        base_url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
        async with httpx.AsyncClient(timeout=20.0) as client:
            try:
                response = await client.post(
                    f"{base_url}/api/embeddings",
                    json={"model": model, "prompt": text},
                )
                response.raise_for_status()
                data = response.json()
                embedding = data.get("embedding") or data.get("embeddings")
                if isinstance(embedding, list) and embedding and isinstance(embedding[0], (int, float)):
                    return [float(value) for value in embedding], "ollama-embedding"
            except Exception:
                pass

    return hashed_embedding(text), "hashed-local-embedding"
