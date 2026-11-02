from __future__ import annotations

import json
import os
import re
import uuid
from pathlib import Path

from fastapi import UploadFile

from .local_ai import normalize_whitespace, ollama_generate_json
from .schemas import IngestionChunk, IngestionPreview

PROJECT_ROOT = Path(__file__).resolve().parents[2]
UPLOAD_DIR = PROJECT_ROOT / "data" / "uploads"
MAX_TEXT_PREVIEW_LENGTH = 24_000
MAX_CHUNKS = 8

TAG_RULES: list[tuple[str, re.Pattern[str]]] = [
    ("childhood", re.compile(r"\bchildhood|school|play|village|growing up\b", re.I)),
    ("migration", re.compile(r"\bmoved|migration|relocated|journey|settled\b", re.I)),
    ("education", re.compile(r"\bschool|college|teacher|exam|study|studied\b", re.I)),
    ("career", re.compile(r"\bwork|job|office|business|career|factory\b", re.I)),
    ("marriage", re.compile(r"\bmarriage|wedding|married|spouse|husband|wife\b", re.I)),
    ("military", re.compile(r"\bwar|army|military|service|regiment\b", re.I)),
    ("faith", re.compile(r"\bfaith|prayer|temple|mosque|church|ritual\b", re.I)),
    ("health", re.compile(r"\bhealth|illness|hospital|doctor|recovery\b", re.I)),
    ("family", re.compile(r"\bfamily|mother|father|parent|grandmother|grandfather\b", re.I)),
    ("resilience", re.compile(r"\bstruggle|hardship|sacrifice|resilience|survived\b", re.I)),
]


def sanitize_file_name(name: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-zA-Z0-9._-]", "-", name))


def detect_modality(file_name: str, mime_type: str) -> tuple[str, str]:
    lower = file_name.lower()
    if mime_type.startswith("text/") or any(
        lower.endswith(ext) for ext in [".txt", ".md", ".csv", ".srt", ".vtt", ".log", ".json"]
    ):
        return ("transcript", "document") if lower.endswith((".srt", ".vtt")) else ("text", "document")
    if mime_type.startswith("image/"):
        return "image", "photo"
    if mime_type.startswith("audio/"):
        return "audio", "audio"
    if mime_type.startswith("video/"):
        return "video", "video"
    if "pdf" in mime_type or lower.endswith(".pdf"):
        return "document", "document"
    return "unknown", "document"


def collect_json_text(value, results: list[str], depth: int = 0) -> None:
    if depth > 5 or len(results) > 120:
        return
    if isinstance(value, str):
        normalized = normalize_whitespace(value)
        if len(normalized) >= 24:
            results.append(normalized)
        return
    if isinstance(value, list):
        for entry in value:
            collect_json_text(entry, results, depth + 1)
        return
    if isinstance(value, dict):
        for entry in value.values():
            collect_json_text(entry, results, depth + 1)


def truncate(value: str, max_length: int) -> str:
    return value if len(value) <= max_length else f"{value[:max_length].rstrip()}..."


def build_chunks(text: str) -> list[IngestionChunk]:
    if not text.strip():
        return []

    paragraphs = [normalize_whitespace(part) for part in re.split(r"\n{2,}", text) if normalize_whitespace(part)]
    chunks: list[IngestionChunk] = []
    buffer = ""

    for paragraph in paragraphs:
        candidate = f"{buffer}\n\n{paragraph}".strip() if buffer else paragraph
        if len(candidate) > 540 and buffer.strip():
            chunks.append(
                IngestionChunk(
                    index=len(chunks),
                    text=buffer.strip(),
                    characterCount=len(buffer.strip()),
                    strategy="paragraph-window",
                )
            )
            buffer = paragraph
        else:
            buffer = candidate

        if len(chunks) >= MAX_CHUNKS:
            break

    if buffer.strip() and len(chunks) < MAX_CHUNKS:
        chunks.append(
            IngestionChunk(
                index=len(chunks),
                text=buffer.strip(),
                characterCount=len(buffer.strip()),
                strategy="paragraph-window",
            )
        )

    if not chunks:
        trimmed = truncate(text, 540)
        chunks.append(
            IngestionChunk(index=0, text=trimmed, characterCount=len(trimmed), strategy="fallback")
        )

    return chunks


def heuristic_tags(text: str) -> list[str]:
    return [tag for tag, pattern in TAG_RULES if pattern.search(text)][:6]


def heuristic_years(text: str) -> list[str]:
    return list(dict.fromkeys(re.findall(r"\b(?:18|19|20)\d{2}\b", text)))[:6]


def heuristic_places(text: str) -> list[str]:
    matches = re.findall(r"\b(?:in|from|at)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})", text)
    return list(dict.fromkeys(matches))[:4]


def sentence_preview(text: str) -> str:
    if not text.strip():
        return "No transcript text extracted yet. This source is stored and ready for OCR or transcription when those local tools are available."
    sentences = [part.strip() for part in re.split(r"(?<=[.!?])\s+", text) if part.strip()]
    return truncate(" ".join(sentences[:2]) if sentences else text, 320)


async def extract_text_from_audio(file_path: Path) -> tuple[str, str | None]:
    try:
        from faster_whisper import WhisperModel  # type: ignore

        model_size = os.getenv("FASTER_WHISPER_MODEL", "tiny")
        model = WhisperModel(model_size, device="cpu", compute_type="int8")
        segments, _info = model.transcribe(str(file_path))
        text = " ".join(segment.text.strip() for segment in segments).strip()
        return text, "faster-whisper"
    except Exception:
        return "", None


async def extract_text_from_pdf(file_path: Path) -> tuple[str, str | None]:
    try:
        from pypdf import PdfReader

        reader = PdfReader(str(file_path))
        text = "\n\n".join((page.extract_text() or "").strip() for page in reader.pages).strip()
        return text, "pypdf"
    except Exception:
        return "", None


async def extract_text_from_image(file_path: Path) -> tuple[str, str | None]:
    try:
        from rapidocr_onnxruntime import RapidOCR  # type: ignore

        engine = RapidOCR()
        results, _ = engine(str(file_path))
        lines = [
            str(entry[1]).strip()
            for entry in results or []
            if isinstance(entry, (list, tuple)) and len(entry) > 1 and str(entry[1]).strip()
        ]
        text = normalize_whitespace(" ".join(lines))
        if text:
            return text, "rapidocr"
    except Exception:
        pass

    try:
        import pytesseract  # type: ignore
        from PIL import Image

        image = Image.open(file_path)
        text = normalize_whitespace(pytesseract.image_to_string(image).strip())
        if text:
            return text, "tesseract"
    except Exception:
        pass

    return "", None


async def extract_text_content(file_name: str, mime_type: str, file_path: Path, raw_bytes: bytes) -> tuple[str, list[str], str]:
    warnings: list[str] = []
    lower = file_name.lower()
    extraction_method = "heuristic-text-read"

    is_text_like = mime_type.startswith("text/") or any(
        lower.endswith(ext) for ext in [".txt", ".md", ".csv", ".srt", ".vtt", ".log", ".json"]
    )

    if is_text_like:
        raw = raw_bytes.decode("utf-8", errors="ignore")
        if lower.endswith(".json"):
            try:
                parsed = json.loads(raw)
                collected: list[str] = []
                collect_json_text(parsed, collected)
                text = truncate(normalize_whitespace("\n\n".join(collected)), MAX_TEXT_PREVIEW_LENGTH)
                return text, warnings, "json-extractor"
            except json.JSONDecodeError:
                warnings.append("JSON parsing failed, so the file was treated as plain text.")

        return truncate(normalize_whitespace(raw), MAX_TEXT_PREVIEW_LENGTH), warnings, extraction_method

    if mime_type.startswith("audio/"):
        text, method = await extract_text_from_audio(file_path)
        if text:
            return truncate(normalize_whitespace(text), MAX_TEXT_PREVIEW_LENGTH), warnings, method or "audio"
        warnings.append("Audio file stored, but faster-whisper did not produce a transcript yet. Keep the package installed and pull the model later when you are ready.")
        return "", warnings, "audio-unavailable"

    if mime_type.startswith("image/"):
        text, method = await extract_text_from_image(file_path)
        if text:
            return truncate(normalize_whitespace(text), MAX_TEXT_PREVIEW_LENGTH), warnings, method or "ocr"
        warnings.append("Image file stored, but OCR tooling did not return readable text. RapidOCR is preferred locally, with Tesseract as a fallback.")
        return "", warnings, "ocr-unavailable"

    if "pdf" in mime_type or lower.endswith(".pdf"):
        text, method = await extract_text_from_pdf(file_path)
        if text:
            return truncate(normalize_whitespace(text), MAX_TEXT_PREVIEW_LENGTH), warnings, method or "pdf"
        warnings.append("PDF stored, but no extractable text was found. OCR can be added later for scanned PDFs.")
        return "", warnings, "pdf-unavailable"

    warnings.append("This file type is stored as source material, but local extraction is not available yet.")
    return "", warnings, "unsupported"


async def normalize_metadata(text: str, original_file_name: str, title_override: str | None) -> tuple[dict, str]:
    if not text.strip():
        return (
            {
                "title": title_override or original_file_name.rsplit(".", 1)[0].replace("-", " "),
                "summary": sentence_preview(text),
                "tags": [],
                "years": [],
                "places": [],
            },
            "heuristic",
        )

    prompt = f"""
You are normalizing archive ingestion text into metadata.
Return JSON only with keys:
title, summary, tags, years, places.

Rules:
- title: concise and human-readable
- summary: 1-2 sentences
- tags: array of up to 6 lower-case topical tags
- years: array of explicit or inferred year-like strings
- places: array of place hints

Source file: {original_file_name}
Preferred title override: {title_override or ""}
Text:
{text[:4000]}
"""

    generated = await ollama_generate_json(prompt)
    if generated:
        return (
            {
                "title": title_override or str(generated.get("title") or "").strip() or original_file_name.rsplit(".", 1)[0].replace("-", " "),
                "summary": str(generated.get("summary") or "").strip() or sentence_preview(text),
                "tags": [str(tag).strip().lower() for tag in generated.get("tags", []) if str(tag).strip()][:6],
                "years": [str(year).strip() for year in generated.get("years", []) if str(year).strip()][:6],
                "places": [str(place).strip() for place in generated.get("places", []) if str(place).strip()][:4],
            },
            "ollama",
        )

    return (
        {
            "title": title_override or next((part.strip() for part in re.split(r"(?<=[.!?])\s+", text) if len(part.strip()) >= 12), original_file_name.rsplit(".", 1)[0].replace("-", " ")),
            "summary": sentence_preview(text),
            "tags": heuristic_tags(text),
            "years": heuristic_years(text),
            "places": heuristic_places(text),
        },
        "heuristic",
    )


async def create_ingestion_preview(
    file: UploadFile,
    person_id: str,
    title: str | None = None,
    narrator_name: str | None = None,
    privacy: str | None = None,
) -> IngestionPreview:
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    upload_token = f"upload-{uuid.uuid4()}"
    cleaned_name = sanitize_file_name(file.filename or "source")
    stored_file_name = f"{upload_token}-{cleaned_name}"
    file_path = UPLOAD_DIR / stored_file_name

    raw_bytes = await file.read()
    file_path.write_bytes(raw_bytes)

    mime_type = file.content_type or "application/octet-stream"
    modality, media_type = detect_modality(file.filename or "source", mime_type)
    text, warnings, extraction_method = await extract_text_content(
        file.filename or "source", mime_type, file_path, raw_bytes
    )
    chunks = build_chunks(text)
    normalized, normalization_method = await normalize_metadata(text, file.filename or "source", title)

    processing_stages = [
        f"persisted:{stored_file_name}",
        f"extract:{extraction_method}",
        f"normalize:{normalization_method}",
        f"chunk:{len(chunks)}",
    ]

    if narrator_name:
        processing_stages.append(f"narrator:{narrator_name}")
    if privacy:
        processing_stages.append(f"privacy:{privacy}")
    if person_id:
        processing_stages.append(f"person:{person_id}")

    return IngestionPreview(
        uploadToken=upload_token,
        originalFileName=file.filename or "source",
        storedFileName=stored_file_name,
        mimeType=mime_type,
        modality=modality,
        mediaType=media_type,
        sourceUrl=f"local://uploads/{stored_file_name}",
        sourceTitle=normalized["title"],
        textLength=len(text),
        extractedText=text,
        summary=normalized["summary"],
        suggestedStoryTitle=normalized["title"],
        suggestedTags=normalized["tags"],
        inferredYears=normalized["years"],
        suggestedPlaces=normalized["places"],
        warnings=warnings,
        chunks=chunks,
        createdAt=os.getenv("KY_FIXED_NOW") or __import__("datetime").datetime.utcnow().isoformat() + "Z",
        extractionMethod=extraction_method,
        normalizationMethod=normalization_method,
        processingStages=processing_stages,
    )
