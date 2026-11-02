from __future__ import annotations

import json
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path
from typing import Any

from .local_ai import cosine_similarity, maybe_embed_text
from .schemas import FamilyArchive

PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = PROJECT_ROOT / "data"
EMBEDDING_CACHE_FILE = DATA_DIR / "embedding-cache.json"
CHROMA_DIR = DATA_DIR / "chroma"
COLLECTION_NAME = "family-memory-stories"


@dataclass
class VectorSearchMatch:
    story_id: str
    score: float
    strategy: str


def story_document_text(story) -> str:
    return f"{story.title}\n{story.narrative}\n{' '.join(story.tags)}".strip()


def content_hash(text: str) -> str:
    return sha256(text.encode("utf-8")).hexdigest()


def load_cache() -> dict[str, Any]:
    if not EMBEDDING_CACHE_FILE.exists():
        return {"items": {}}

    try:
        return json.loads(EMBEDDING_CACHE_FILE.read_text())
    except json.JSONDecodeError:
        return {"items": {}}


def save_cache(cache: dict[str, Any]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    EMBEDDING_CACHE_FILE.write_text(json.dumps(cache, indent=2))


def try_get_chroma_collection():
    try:
        import chromadb  # type: ignore

        CHROMA_DIR.mkdir(parents=True, exist_ok=True)
        client = chromadb.PersistentClient(
            path=str(CHROMA_DIR),
            settings=chromadb.Settings(
                anonymized_telemetry=False,
                chroma_product_telemetry_impl="app.chroma_telemetry.NoOpTelemetry",
            ),
        )
        return client.get_or_create_collection(name=COLLECTION_NAME)
    except Exception:
        return None


async def upsert_story_vectors(archive: FamilyArchive) -> tuple[dict[str, Any], str]:
    cache = load_cache()
    items = cache.setdefault("items", {})
    collection = try_get_chroma_collection()
    used_strategy = "hashed-cache"

    chroma_ids: list[str] = []
    chroma_embeddings: list[list[float]] = []
    chroma_documents: list[str] = []
    chroma_metadatas: list[dict[str, Any]] = []

    for story in archive.stories:
        text = story_document_text(story)
        digest = content_hash(text)
        cached = items.get(story.id)

        if cached and cached.get("contentHash") == digest:
            embedding = cached["embedding"]
            strategy = cached.get("strategy", "hashed-cache")
        else:
            embedding, strategy = await maybe_embed_text(text)
            items[story.id] = {
                "contentHash": digest,
                "embedding": embedding,
                "strategy": strategy,
                "personId": story.personId,
                "title": story.title,
                "capturedAt": story.capturedAt,
            }
            used_strategy = strategy

        if collection is not None:
            chroma_ids.append(story.id)
            chroma_embeddings.append(embedding)
            chroma_documents.append(text)
            chroma_metadatas.append(
                {
                    "personId": story.personId,
                    "title": story.title,
                    "capturedAt": story.capturedAt,
                }
            )

    save_cache(cache)

    if collection is not None and chroma_ids:
        collection.upsert(
            ids=chroma_ids,
            embeddings=chroma_embeddings,
            documents=chroma_documents,
            metadatas=chroma_metadatas,
        )
        return cache, "chroma-or-cache"

    return cache, used_strategy


async def query_story_vectors(
    archive: FamilyArchive, query_text: str, top_k: int = 8
) -> tuple[list[VectorSearchMatch], str]:
    cache, cache_strategy = await upsert_story_vectors(archive)
    collection = try_get_chroma_collection()

    query_embedding, embed_strategy = await maybe_embed_text(query_text)
    strategy = f"{cache_strategy}+{embed_strategy}"

    if collection is not None:
        try:
            result = collection.query(
                query_embeddings=[query_embedding],
                n_results=min(top_k, max(len(archive.stories), 1)),
            )
            ids = result.get("ids", [[]])[0]
            distances = result.get("distances", [[]])[0]
            matches = [
                VectorSearchMatch(
                    story_id=story_id,
                    score=max(0.0, 1.0 - float(distance)),
                    strategy=f"chroma:{embed_strategy}",
                )
                for story_id, distance in zip(ids, distances)
            ]
            return matches, f"chroma:{embed_strategy}"
        except Exception:
            pass

    items = cache.get("items", {})
    scored: list[VectorSearchMatch] = []
    for story_id, item in items.items():
        embedding = item.get("embedding", [])
        score = max(0.0, cosine_similarity(query_embedding, embedding))
        scored.append(
            VectorSearchMatch(
                story_id=story_id,
                score=score,
                strategy=f"json-cache:{embed_strategy}",
            )
        )

    scored.sort(key=lambda match: match.score, reverse=True)
    return scored[:top_k], f"json-cache:{embed_strategy}"
