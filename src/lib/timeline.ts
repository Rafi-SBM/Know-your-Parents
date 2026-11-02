import { FamilyArchive, Person, Story } from "@/lib/archive-types";
import { TimelineEvent, TimelineResponse } from "@/lib/timeline-types";

function getPersonLabel(person: Person): string {
  return (
    person.preferredName?.trim() ||
    `${person.givenName} ${person.familyName}`.trim()
  );
}

function titleCase(value: string): string {
  return value
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function snippet(text: string): string {
  return text.length <= 180 ? text : `${text.slice(0, 180).trimEnd()}...`;
}

function inferConfidence(source: string): TimelineEvent["confidence"] {
  if (/^\d{4}(-\d{2})?(-\d{2})?$/.test(source)) {
    return "high";
  }

  if (/\bafter|before|during|around|when\b/i.test(source)) {
    return "medium";
  }

  return "low";
}

function parseAnchors(
  story: Story,
  person: Person,
): Array<
  Pick<TimelineEvent, "approximateDate" | "evidence" | "title" | "confidence">
> {
  const anchors: Array<
    Pick<TimelineEvent, "approximateDate" | "evidence" | "title" | "confidence">
  > = [];
  const text = story.narrative;

  const explicitYears = text.match(/\b(18|19|20)\d{2}\b/g) ?? [];
  for (const year of [...new Set(explicitYears)].slice(0, 3)) {
    anchors.push({
      approximateDate: year,
      evidence: `Explicit year found in the story text: ${year}`,
      title: story.title,
      confidence: "high",
    });
  }

  const ageMatch = text.match(/\bwhen\s+i\s+was\s+(\d{1,2})\b/i);
  if (ageMatch && person.birthDate) {
    const birthYear = Number(person.birthDate.slice(0, 4));
    const age = Number(ageMatch[1]);
    if (Number.isFinite(birthYear) && Number.isFinite(age)) {
      anchors.push({
        approximateDate: `${birthYear + age}`,
        evidence: `Derived from phrase "${ageMatch[0]}" using birth year ${birthYear}`,
        title: `${story.title} (derived age anchor)`,
        confidence: "medium",
      });
    }
  }

  const relativePhrases = [
    { pattern: /\bafter marriage\b/i, label: "After marriage" },
    { pattern: /\bbefore marriage\b/i, label: "Before marriage" },
    { pattern: /\bduring school\b/i, label: "During school years" },
    { pattern: /\bfirst job\b/i, label: "Around first job" },
    { pattern: /\bafter the wedding\b/i, label: "After the wedding" },
    { pattern: /\bin childhood\b/i, label: "Childhood period" },
  ];

  for (const phrase of relativePhrases) {
    if (phrase.pattern.test(text)) {
      anchors.push({
        approximateDate: phrase.label,
        evidence: `Relative temporal phrase detected in the story: ${phrase.label}`,
        title: `${story.title} (relative anchor)`,
        confidence: "medium",
      });
    }
  }

  if (anchors.length === 0) {
    anchors.push({
      approximateDate: story.capturedAt.slice(0, 10),
      evidence:
        "No life-period anchor found, so the story capture date is used as a fallback.",
      title: `${story.title} (capture fallback)`,
      confidence: "low",
    });
  }

  return anchors;
}

function extractPlace(story: Story, person: Person): string | undefined {
  const placePatterns = [
    /\bin\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g,
    /\bfrom\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g,
  ];

  for (const pattern of placePatterns) {
    const match = pattern.exec(story.narrative);
    if (match?.[1]) {
      return titleCase(match[1]);
    }
  }

  return person.birthPlace?.trim() || undefined;
}

function eventSortValue(event: TimelineEvent): string {
  const yearMatch = event.approximateDate.match(/\b(18|19|20)\d{2}\b/);
  return yearMatch ? yearMatch[0] : `9999-${event.approximateDate}`;
}

export function synthesizeTimeline(
  archive: FamilyArchive,
  focusPersonId?: string,
): TimelineResponse {
  const peopleById = new Map(
    archive.people.map((person) => [person.id, person]),
  );
  const candidateStories = focusPersonId
    ? archive.stories.filter((story) => story.personId === focusPersonId)
    : archive.stories;

  const events: TimelineEvent[] = candidateStories.flatMap((story) => {
    const person = peopleById.get(story.personId);
    if (!person) {
      return [];
    }

    const place = extractPlace(story, person);

    return parseAnchors(story, person).map((anchor, index) => ({
      id: `${story.id}-timeline-${index}`,
      personId: story.personId,
      personName: getPersonLabel(person),
      title: anchor.title,
      approximateDate: anchor.approximateDate,
      normalizedDate: /^\d{4}(-\d{2})?(-\d{2})?$/.test(anchor.approximateDate)
        ? anchor.approximateDate
        : undefined,
      confidence: anchor.confidence || inferConfidence(anchor.approximateDate),
      sourceStoryId: story.id,
      sourceStoryTitle: story.title,
      evidence: `${anchor.evidence} Evidence snippet: ${snippet(story.narrative)}`,
      place,
      tags: story.tags,
      normalizationMethod: "heuristic",
    }));
  });

  events.sort((a, b) => eventSortValue(a).localeCompare(eventSortValue(b)));

  const focusPerson = focusPersonId ? peopleById.get(focusPersonId) : undefined;

  return {
    focusPersonId,
    focusPersonName: focusPerson ? getPersonLabel(focusPerson) : undefined,
    events,
  };
}
