from __future__ import annotations

import re
from collections import deque

from .schemas import FamilyArchive, Person, RetrievalMatch, RetrievalResponse
from .vector_store import query_story_vectors

STOP_WORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "but",
    "by",
    "for",
    "from",
    "how",
    "i",
    "in",
    "into",
    "is",
    "it",
    "me",
    "my",
    "of",
    "on",
    "or",
    "our",
    "that",
    "the",
    "their",
    "them",
    "they",
    "this",
    "to",
    "was",
    "what",
    "when",
    "where",
    "who",
    "why",
    "with",
    "you",
    "your",
}


def tokenize(value: str) -> list[str]:
    parts = re.sub(r"[^a-z0-9\s]", " ", value.lower()).split()
    return [part for part in parts if len(part) > 2 and part not in STOP_WORDS]


def unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))


def person_name(person: Person) -> str:
    return person.preferredName.strip() if person.preferredName else f"{person.givenName} {person.familyName}".strip()


def excerpt(text: str) -> str:
    return text if len(text) <= 240 else f"{text[:240].rstrip()}..."


def build_distance_map(archive: FamilyArchive, focus_person_id: str) -> dict[str, int]:
    adjacency: dict[str, list[str]] = {}
    for person in archive.people:
        adjacency[person.id] = unique(person.parentIds + person.childIds + person.spouseIds)

    distances: dict[str, int] = {}
    queue: deque[tuple[str, int]] = deque([(focus_person_id, 0)])

    while queue:
        current_id, distance = queue.popleft()
        if current_id in distances:
            continue

        distances[current_id] = distance
        for neighbor in adjacency.get(current_id, []):
            if neighbor not in distances and distance < 2:
                queue.append((neighbor, distance + 1))

    return distances


async def query_archive_memories(
    archive: FamilyArchive, question: str, focus_person_id: str | None = None
) -> RetrievalResponse:
    people_by_id = {person.id: person for person in archive.people}
    query_terms = unique(tokenize(question))[:12]
    distance_map = build_distance_map(archive, focus_person_id) if focus_person_id else {}
    focus_person_name = (
        person_name(people_by_id[focus_person_id])
        if focus_person_id and focus_person_id in people_by_id
        else None
    )

    vector_matches, embedding_strategy = await query_story_vectors(archive, question, top_k=12)
    vector_map = {match.story_id: match for match in vector_matches}
    expanded_person_ids = (
        [person_id for person_id, distance in distance_map.items() if distance <= 2]
        if focus_person_id
        else []
    )

    matches: list[RetrievalMatch] = []
    for story in archive.stories:
        person = people_by_id.get(story.personId)
        title_terms = tokenize(story.title)
        narrative_terms = tokenize(story.narrative)
        tag_terms = [tag.lower() for tag in story.tags]
        story_terms = set(title_terms + narrative_terms + tag_terms)
        matched_terms = [term for term in query_terms if term in story_terms]
        matched_tags = [tag for tag in story.tags if tag.lower() in query_terms]
        relationship_distance = distance_map.get(story.personId) if focus_person_id else None

        lexical_score = float(len(matched_terms) * 8 + len(matched_tags) * 5)
        if any(term in title_terms for term in matched_terms):
            lexical_score += 4

        graph_boost = 0.0
        if focus_person_id and story.personId == focus_person_id:
            graph_boost += 12
        elif relationship_distance == 1:
            graph_boost += 6
        elif relationship_distance == 2:
            graph_boost += 3

        vector_score = vector_map.get(story.id).score if story.id in vector_map else 0.0
        score = lexical_score + graph_boost + (vector_score * 100.0)

        if len(story.narrative) > 280:
            score += 1.0

        if score <= 0:
            continue

        reasons: list[str] = []
        if matched_terms:
            reasons.append(f"Matched terms: {', '.join(matched_terms)}")
        if matched_tags:
            reasons.append(f"Matched tags: {', '.join(matched_tags)}")
        if relationship_distance == 0:
            reasons.append("Belongs directly to the selected family member.")
        elif relationship_distance == 1:
            reasons.append("Expanded through a direct family relationship hop.")
        elif relationship_distance == 2:
            reasons.append("Expanded through a second-hop family relationship.")
        reasons.append(f"Vector similarity computed with {embedding_strategy}.")

        matches.append(
            RetrievalMatch(
                storyId=story.id,
                personId=story.personId,
                personName=person_name(person) if person else "Unknown person",
                title=story.title,
                excerpt=excerpt(story.narrative),
                score=int(round(score)),
                relationshipDistance=relationship_distance,
                matchedTags=matched_tags,
                matchedTerms=matched_terms,
                reasons=reasons,
                capturedAt=story.capturedAt,
                lexicalScore=round(lexical_score, 2),
                vectorScore=round(vector_score, 4),
                graphBoost=round(graph_boost, 2),
                strategy=f"hybrid-graph-vector:{embedding_strategy}",
            )
        )

    matches.sort(key=lambda match: (match.score, match.capturedAt), reverse=True)
    return RetrievalResponse(
        question=question,
        focusPersonId=focus_person_id,
        focusPersonName=focus_person_name,
        queryTerms=query_terms,
        matches=matches[:6],
        strategy=f"hybrid-graph-vector:{embedding_strategy}",
        expandedPersonIds=expanded_person_ids,
    )
