from __future__ import annotations

import re

from .local_ai import ollama_generate_json
from .schemas import FamilyArchive, Person, Story, TimelineEvent, TimelineResponse


def person_name(person: Person) -> str:
    return person.preferredName.strip() if person.preferredName else f"{person.givenName} {person.familyName}".strip()


def snippet(text: str) -> str:
    return text if len(text) <= 180 else f"{text[:180].rstrip()}..."


def heuristic_anchors(story: Story, person: Person) -> list[dict[str, str]]:
    anchors: list[dict[str, str]] = []
    text = story.narrative

    years = list(dict.fromkeys(re.findall(r"\b(?:18|19|20)\d{2}\b", text)))[:3]
    for year in years:
        anchors.append(
            {
                "approximateDate": year,
                "normalizedDate": year,
                "evidence": f"Explicit year found in the story text: {year}",
                "title": story.title,
                "confidence": "high",
                "normalizationMethod": "heuristic",
            }
        )

    age_match = re.search(r"\bwhen\s+i\s+was\s+(\d{1,2})\b", text, re.I)
    if age_match and person.birthDate:
        birth_year = int(person.birthDate[:4])
        age = int(age_match.group(1))
        anchors.append(
            {
                "approximateDate": str(birth_year + age),
                "normalizedDate": str(birth_year + age),
                "evidence": f'Derived from phrase "{age_match.group(0)}" using birth year {birth_year}',
                "title": f"{story.title} (derived age anchor)",
                "confidence": "medium",
                "normalizationMethod": "heuristic",
            }
        )

    phrase_rules = [
        (re.compile(r"\bafter marriage\b", re.I), "After marriage"),
        (re.compile(r"\bbefore marriage\b", re.I), "Before marriage"),
        (re.compile(r"\bduring school\b", re.I), "During school years"),
        (re.compile(r"\bfirst job\b", re.I), "Around first job"),
        (re.compile(r"\bafter the wedding\b", re.I), "After the wedding"),
        (re.compile(r"\bin childhood\b", re.I), "Childhood period"),
    ]
    for pattern, label in phrase_rules:
        if pattern.search(text):
            anchors.append(
                {
                    "approximateDate": label,
                    "normalizedDate": None,
                    "evidence": f"Relative temporal phrase detected in the story: {label}",
                    "title": f"{story.title} (relative anchor)",
                    "confidence": "medium",
                    "normalizationMethod": "heuristic",
                }
            )

    if not anchors:
        anchors.append(
            {
                "approximateDate": story.capturedAt[:10],
                "normalizedDate": story.capturedAt[:10],
                "evidence": "No life-period anchor found, so the story capture date is used as a fallback.",
                "title": f"{story.title} (capture fallback)",
                "confidence": "low",
                "normalizationMethod": "heuristic",
            }
        )

    return anchors


async def normalize_story_with_ollama(story: Story, person: Person) -> dict | None:
    prompt = f"""
You normalize life-memory text into a timeline event.
Return JSON only with keys:
title, approximate_date, normalized_date, place, confidence, evidence

Rules:
- approximate_date can be relative if exact year is unknown
- normalized_date should be YYYY or YYYY-MM-DD only when strongly grounded
- confidence must be low, medium, or high
- keep title concise

Person:
- name: {person_name(person)}
- birth year: {(person.birthDate or '')[:4]}
- birth place: {person.birthPlace or ''}

Story title: {story.title}
Story text:
{story.narrative[:4000]}
"""
    return await ollama_generate_json(prompt)


def extract_place_from_story(story: Story, person: Person) -> str | None:
    patterns = [
        re.compile(r"\bin\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})"),
        re.compile(r"\bfrom\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})"),
    ]
    for pattern in patterns:
        match = pattern.search(story.narrative)
        if match:
            return match.group(1)
    return person.birthPlace.strip() if person.birthPlace else None


def sort_value(event: TimelineEvent) -> str:
    candidate = event.normalizedDate or event.approximateDate
    match = re.search(r"\b(?:18|19|20)\d{2}\b", candidate)
    return match.group(0) if match else f"9999-{candidate}"


async def synthesize_timeline(
    archive: FamilyArchive, focus_person_id: str | None = None
) -> TimelineResponse:
    people_by_id = {person.id: person for person in archive.people}
    stories = (
        [story for story in archive.stories if story.personId == focus_person_id]
        if focus_person_id
        else archive.stories
    )

    events: list[TimelineEvent] = []
    for story in stories:
        person = people_by_id.get(story.personId)
        if not person:
            continue

        place = extract_place_from_story(story, person)
        normalized = await normalize_story_with_ollama(story, person)
        if normalized:
            events.append(
                TimelineEvent(
                    id=f"{story.id}-timeline-llm",
                    personId=story.personId,
                    personName=person_name(person),
                    title=str(normalized.get("title") or story.title).strip(),
                    approximateDate=str(normalized.get("approximate_date") or story.capturedAt[:10]).strip(),
                    normalizedDate=str(normalized.get("normalized_date")).strip() if normalized.get("normalized_date") else None,
                    confidence=str(normalized.get("confidence") or "medium"),
                    sourceStoryId=story.id,
                    sourceStoryTitle=story.title,
                    evidence=f'{str(normalized.get("evidence") or "LLM normalization generated a timeline candidate.").strip()} Evidence snippet: {snippet(story.narrative)}',
                    place=str(normalized.get("place") or place).strip() if (normalized.get("place") or place) else None,
                    tags=story.tags,
                    normalizationMethod="ollama",
                )
            )
            continue

        for index, anchor in enumerate(heuristic_anchors(story, person)):
            events.append(
                TimelineEvent(
                    id=f"{story.id}-timeline-{index}",
                    personId=story.personId,
                    personName=person_name(person),
                    title=anchor["title"],
                    approximateDate=anchor["approximateDate"],
                    normalizedDate=anchor["normalizedDate"],
                    confidence=anchor["confidence"],
                    sourceStoryId=story.id,
                    sourceStoryTitle=story.title,
                    evidence=f'{anchor["evidence"]} Evidence snippet: {snippet(story.narrative)}',
                    place=place,
                    tags=story.tags,
                    normalizationMethod="heuristic",
                )
            )

    events.sort(key=sort_value)
    focus_name = person_name(people_by_id[focus_person_id]) if focus_person_id and focus_person_id in people_by_id else None
    return TimelineResponse(focusPersonId=focus_person_id, focusPersonName=focus_name, events=events)
