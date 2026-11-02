from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


PrivacyLevel = Literal["private", "family", "public"]


class Person(BaseModel):
    id: str
    givenName: str
    familyName: str
    preferredName: str | None = None
    relationshipToYou: str | None = None
    isLiving: bool
    birthDate: str | None = None
    deathDate: str | None = None
    birthPlace: str | None = None
    biography: str | None = None
    parentIds: list[str] = Field(default_factory=list)
    spouseIds: list[str] = Field(default_factory=list)
    childIds: list[str] = Field(default_factory=list)
    storyIds: list[str] = Field(default_factory=list)
    eventIds: list[str] = Field(default_factory=list)


class Story(BaseModel):
    id: str
    personId: str
    title: str
    narrative: str
    narratorName: str | None = None
    capturedAt: str
    tags: list[str] = Field(default_factory=list)
    privacy: PrivacyLevel
    mediaIds: list[str] = Field(default_factory=list)
    sourceIds: list[str] = Field(default_factory=list)


class FamilyArchive(BaseModel):
    schemaVersion: int
    archiveId: str
    createdAt: str
    updatedAt: str
    people: list[Person] = Field(default_factory=list)
    stories: list[Story] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)


class RetrievalMatch(BaseModel):
    storyId: str
    personId: str
    personName: str
    title: str
    excerpt: str
    score: int
    relationshipDistance: int | None = None
    matchedTags: list[str] = Field(default_factory=list)
    matchedTerms: list[str] = Field(default_factory=list)
    reasons: list[str] = Field(default_factory=list)
    capturedAt: str
    lexicalScore: float | None = None
    vectorScore: float | None = None
    graphBoost: float | None = None
    strategy: str | None = None


class RetrievalResponse(BaseModel):
    question: str
    focusPersonId: str | None = None
    focusPersonName: str | None = None
    queryTerms: list[str] = Field(default_factory=list)
    matches: list[RetrievalMatch] = Field(default_factory=list)
    strategy: str | None = None
    expandedPersonIds: list[str] = Field(default_factory=list)


class RetrievalQueryRequest(BaseModel):
    archive: FamilyArchive
    question: str
    focusPersonId: str | None = None


class AdvisorCitation(BaseModel):
    storyId: str
    personId: str
    personName: str
    title: str
    excerpt: str
    score: int


class AdvisorResponse(BaseModel):
    question: str
    focusPersonId: str | None = None
    focusPersonName: str | None = None
    mode: Literal["template", "ollama", "refusal"]
    answer: str
    citations: list[AdvisorCitation] = Field(default_factory=list)
    guardrails: list[str] = Field(default_factory=list)
    retrievalTerms: list[str] = Field(default_factory=list)
    confidence: Literal["low", "medium", "high"]
    stages: list["AdvisorStage"] = Field(default_factory=list)
    retrievalStrategy: str | None = None


class AdvisorRequest(BaseModel):
    archive: FamilyArchive
    question: str
    focusPersonId: str | None = None
    history: list["AdvisorMessage"] = Field(default_factory=list)


class AdvisorStage(BaseModel):
    stage: Literal["reflect", "retrieve", "draft", "guardrails", "finalize"]
    status: Literal["completed", "skipped"]
    summary: str


class AdvisorMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class TimelineEvent(BaseModel):
    id: str
    personId: str
    personName: str
    title: str
    approximateDate: str
    normalizedDate: str | None = None
    confidence: Literal["low", "medium", "high"]
    sourceStoryId: str
    sourceStoryTitle: str
    evidence: str
    place: str | None = None
    tags: list[str] = Field(default_factory=list)
    normalizationMethod: Literal["heuristic", "ollama"] | None = None


class TimelineResponse(BaseModel):
    focusPersonId: str | None = None
    focusPersonName: str | None = None
    events: list[TimelineEvent] = Field(default_factory=list)


class TimelineRequest(BaseModel):
    archive: FamilyArchive
    focusPersonId: str | None = None


class GraphNode(BaseModel):
    id: str
    label: str
    relationshipToYou: str | None = None
    generationDepth: int
    storyCount: int
    isLiving: bool


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    type: Literal["parent", "spouse", "child"]


class GraphResponse(BaseModel):
    nodes: list[GraphNode] = Field(default_factory=list)
    edges: list[GraphEdge] = Field(default_factory=list)


class GraphRequest(BaseModel):
    archive: FamilyArchive


class IngestionChunk(BaseModel):
    index: int
    text: str
    characterCount: int
    strategy: str | None = None


class IngestionPreview(BaseModel):
    uploadToken: str
    originalFileName: str
    storedFileName: str
    mimeType: str
    modality: Literal["text", "transcript", "document", "image", "audio", "video", "unknown"]
    mediaType: Literal["photo", "audio", "video", "document"]
    sourceUrl: str
    sourceTitle: str
    textLength: int
    extractedText: str
    summary: str
    suggestedStoryTitle: str
    suggestedTags: list[str] = Field(default_factory=list)
    inferredYears: list[str] = Field(default_factory=list)
    suggestedPlaces: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)
    chunks: list[IngestionChunk] = Field(default_factory=list)
    createdAt: str
    extractionMethod: str | None = None
    normalizationMethod: str | None = None
    processingStages: list[str] = Field(default_factory=list)
