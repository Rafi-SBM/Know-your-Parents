# Know Your Parents AI Service

This optional FastAPI service sits behind the Next.js UI and provides a cleaner
place for AI-heavy workflows.

It is designed to stay free-tier and open-source:

- local heuristics by default
- optional local Ollama generation
- optional local Whisper and OCR hooks that now map to installed packages
- easy future swap-in for richer graph retrieval and persistence
- fixture-backed eval route for recruiter-friendly quality checks

## Endpoints

- `GET /health`
- `POST /ingest/preview`
- `POST /graph/synthesize`
- `POST /timeline/synthesize`
- `POST /retrieval/query`
- `POST /advisor/answer`
- `GET /evals/advisor`

## Run locally

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## Next.js integration

In the Next.js app:

```bash
export KY_AI_BACKEND_URL=http://127.0.0.1:8001
```

When this env var is present, the retrieval and advisor API routes can delegate
to the FastAPI service instead of using the in-process TypeScript fallback.

## Useful environment variables

- `OLLAMA_ENABLE=true`
- `OLLAMA_URL=http://127.0.0.1:11434`
- `OLLAMA_MODEL=qwen2.5:3b`
- `OLLAMA_EMBEDDING_MODEL=nomic-embed-text`
- `FASTER_WHISPER_MODEL=tiny`

## Future upgrades

- `faster-whisper` for audio transcription
- RapidOCR or another OCR provider for images and PDFs
- richer graph traversal or Neo4j-backed relationship reasoning
- LLM-backed temporal normalization for richer timeline synthesis
- Chroma or pgvector for embeddings
- Neo4j or NetworkX-backed relationship traversal
- Phoenix or promptfoo overlays for deeper regression testing
