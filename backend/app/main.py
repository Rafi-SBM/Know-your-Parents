from __future__ import annotations

from fastapi import FastAPI, File, Form, UploadFile

from .advisor import answer_archive_question
from .evals import run_advisor_eval_suite
from .graph import synthesize_graph
from .ingestion import create_ingestion_preview
from .retrieval import query_archive_memories
from .schemas import AdvisorRequest, GraphRequest, RetrievalQueryRequest, TimelineRequest
from .timeline import synthesize_timeline

app = FastAPI(title="Know Your Parents AI Service", version="0.1.0")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/evals/advisor")
async def advisor_evals():
    return await run_advisor_eval_suite()


@app.post("/retrieval/query")
async def retrieval_query(payload: RetrievalQueryRequest):
    return await query_archive_memories(
        payload.archive, payload.question, payload.focusPersonId
    )


@app.post("/advisor/answer")
async def advisor_answer(payload: AdvisorRequest):
    return await answer_archive_question(
        payload.archive, payload.question, payload.focusPersonId, payload.history
    )


@app.post("/timeline/synthesize")
async def timeline_synthesize(payload: TimelineRequest):
    return await synthesize_timeline(payload.archive, payload.focusPersonId)


@app.post("/graph/synthesize")
async def graph_synthesize(payload: GraphRequest):
    return synthesize_graph(payload.archive)


@app.post("/ingest/preview")
async def ingest_preview(
    file: UploadFile = File(...),
    personId: str = Form(...),
    title: str | None = Form(None),
    narratorName: str | None = Form(None),
    privacy: str | None = Form(None),
):
    return await create_ingestion_preview(
        file=file,
        person_id=personId,
        title=title,
        narrator_name=narratorName,
        privacy=privacy,
    )
