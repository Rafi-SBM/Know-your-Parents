from __future__ import annotations

import re

from .local_ai import ollama_generate
from .retrieval import query_archive_memories
from .schemas import AdvisorCitation, AdvisorMessage, AdvisorResponse, AdvisorStage, FamilyArchive

HIGH_RISK_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("medical", re.compile(r"\bmedicine|medical|doctor|diagnosis|treatment|illness|health\b", re.I)),
    ("financial", re.compile(r"\binvest|loan|money|financial|debt|stock|tax|insurance\b", re.I)),
    ("legal", re.compile(r"\blegal|lawyer|court|lawsuit|will|contract|crime\b", re.I)),
    ("mental-health", re.compile(r"\bsuicide|self harm|depression|panic|trauma\b", re.I)),
]


def build_citations(matches) -> list[AdvisorCitation]:
    return [
        AdvisorCitation(
            storyId=match.storyId,
            personId=match.personId,
            personName=match.personName,
            title=match.title,
            excerpt=match.excerpt,
            score=match.score,
        )
        for match in matches[:3]
    ]


def detect_guardrails(question: str) -> list[str]:
    return [label for label, pattern in HIGH_RISK_PATTERNS if pattern.search(question)]


def confidence_for(scores: list[int]) -> str:
    top = scores[0] if scores else 0
    total = sum(scores)
    if top >= 24 and total >= 42:
        return "high"
    if top >= 12 and total >= 20:
        return "medium"
    return "low"


def reflection_summary(question: str, focus_person_name: str | None, history: list[AdvisorMessage]) -> str:
    turn_note = f" with {len(history)} prior turns of context" if history else ""
    if focus_person_name:
        return f"Interpreting the request{turn_note} as a family-memory question about {focus_person_name}: {question}"
    return f"Interpreting the request{turn_note} as an archive-wide family-memory question: {question}"


def template_answer(question: str, matches, focus_person_name: str | None) -> str:
    opening = (
        f"Based on the strongest memories connected to {focus_person_name}, here is the most grounded answer I can give."
        if focus_person_name
        else "Based on the strongest memories in the archive, here is the most grounded answer I can give."
    )

    lines = []
    for index, match in enumerate(matches[:3]):
        lead = (
            "The clearest supporting memory"
            if index == 0
            else "A second supporting memory"
            if index == 1
            else "Another related memory"
        )
        lines.append(f'{lead} comes from "{match.title}" about {match.personName}. {match.excerpt}')

    return f"{opening}\n\nQuestion: {question}\n\n" + "\n\n".join(lines) + "\n\nThis answer stays close to recorded memories rather than inventing missing facts."


async def draft_with_ollama(
    question: str,
    focus_person_name: str | None,
    citations: list[AdvisorCitation],
    history: list[AdvisorMessage],
) -> str | None:
    prompt_lines = [
        "You are a grounded family memory assistant.",
        "Only answer from the evidence below.",
        "Do not invent facts.",
        "If evidence is thin, say so.",
        "Do not give medical, financial, or legal advice.",
    ]
    if focus_person_name:
        prompt_lines.append(f"Focus person: {focus_person_name}")
    if history:
        prompt_lines.append("Conversation history:")
        for message in history[-6:]:
            prompt_lines.append(f"- {message.role}: {message.content}")
    prompt_lines.append(f"Question: {question}")
    prompt_lines.append("Evidence:")
    for index, citation in enumerate(citations, start=1):
        prompt_lines.append(
            f"{index}. {citation.title} | {citation.personName} | {citation.excerpt}"
        )
    prompt_lines.append(
        "Return a short, warm answer in 2 paragraphs max and mention uncertainty when needed."
    )
    return await ollama_generate("\n".join(prompt_lines))


async def answer_archive_question(
    archive: FamilyArchive,
    question: str,
    focus_person_id: str | None = None,
    history: list[AdvisorMessage] | None = None,
) -> AdvisorResponse:
    history = history or []
    stages: list[AdvisorStage] = []
    stages.append(
        AdvisorStage(
            stage="reflect",
            status="completed",
            summary=reflection_summary(question, focus_person_name=None, history=history),
        )
    )

    retrieval = await query_archive_memories(archive, question, focus_person_id)
    stages.append(
        AdvisorStage(
            stage="retrieve",
            status="completed",
            summary=f"Retrieved {len(retrieval.matches)} candidate memories using {retrieval.strategy}.",
        )
    )

    citations = build_citations(retrieval.matches)
    guardrails = detect_guardrails(question)
    confidence = confidence_for([match.score for match in retrieval.matches])

    if not citations:
        stages.append(
            AdvisorStage(
                stage="guardrails",
                status="completed",
                summary="Refused because no grounded evidence was retrieved.",
            )
        )
        stages.append(
            AdvisorStage(stage="finalize", status="completed", summary="Returned an evidence refusal.")
        )
        return AdvisorResponse(
            question=question,
            focusPersonId=focus_person_id,
            focusPersonName=retrieval.focusPersonName,
            mode="refusal",
            answer="I do not have enough grounded family evidence to answer that yet. Add more stories, transcripts, or source material first.",
            citations=[],
            guardrails=["insufficient-evidence"],
            retrievalTerms=retrieval.queryTerms,
            confidence="low",
            stages=stages,
            retrievalStrategy=retrieval.strategy,
        )

    if guardrails:
        stages.append(
            AdvisorStage(
                stage="draft",
                status="skipped",
                summary="Drafting skipped because the request hit a high-risk advice category.",
            )
        )
        stages.append(
            AdvisorStage(
                stage="guardrails",
                status="completed",
                summary=f"Blocked high-risk category: {', '.join(guardrails)}.",
            )
        )
        stages.append(
            AdvisorStage(stage="finalize", status="completed", summary="Returned a safe refusal.")
        )
        return AdvisorResponse(
            question=question,
            focusPersonId=focus_person_id,
            focusPersonName=retrieval.focusPersonName,
            mode="refusal",
            answer="I can summarize what the archive records, but I should not turn family memories into medical, financial, legal, or crisis advice. Please use a qualified professional for real-world guidance.",
            citations=citations,
            guardrails=guardrails + ["high-risk-domain"],
            retrievalTerms=retrieval.queryTerms,
            confidence=confidence,
            stages=stages,
            retrievalStrategy=retrieval.strategy,
        )

    answer = template_answer(question, retrieval.matches, retrieval.focusPersonName)
    mode = "template"
    stages.append(
        AdvisorStage(
            stage="draft",
            status="completed",
            summary="Created a grounded draft from the top retrieved memories.",
        )
    )

    ollama_answer = await draft_with_ollama(
        question, retrieval.focusPersonName, citations, history
    )
    if ollama_answer:
        answer = ollama_answer
        mode = "ollama"

    stages.append(
        AdvisorStage(
            stage="guardrails",
            status="completed",
            summary="Checked for high-risk advice categories and evidence sufficiency.",
        )
    )

    if confidence == "low":
        answer = f"{answer}\n\nConfidence is limited because the supporting evidence is still sparse or only loosely connected to the question."

    stages.append(
        AdvisorStage(
            stage="finalize",
            status="completed",
            summary=f"Delivered the final answer in {mode} mode with {len(citations)} citations.",
        )
    )

    return AdvisorResponse(
        question=question,
        focusPersonId=focus_person_id,
        focusPersonName=retrieval.focusPersonName,
        mode=mode,
        answer=answer,
        citations=citations,
        guardrails=guardrails,
        retrievalTerms=retrieval.queryTerms,
        confidence=confidence,
        stages=stages,
        retrievalStrategy=retrieval.strategy,
    )
