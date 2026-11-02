import { FamilyArchive, Person } from "@/lib/archive-types";
import { RetrievalMatch, RetrievalResponse } from "@/lib/retrieval-types";

const stopWords = new Set([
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
  "did",
  "does",
  "tell",
  "about",
  "have",
  "has",
  "were",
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
]);

const queryAliases: Record<string, string> = {
  decide: "decision",
  decided: "decision",
  deciding: "decision",
  decisions: "decision",
  cars: "car",
  memories: "memory",
  stories: "story",
};

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function personName(person: Person): string {
  return (
    person.preferredName?.trim() ||
    `${person.givenName} ${person.familyName}`.trim()
  );
}

function excerpt(text: string): string {
  return text.length <= 240 ? text : `${text.slice(0, 240).trimEnd()}...`;
}

function hashToken(token: string, dimensions: number): [number, number] {
  let hash = 0;
  for (let index = 0; index < token.length; index += 1) {
    hash = (hash * 31 + token.charCodeAt(index)) >>> 0;
  }
  return [hash % dimensions, hash % 2 === 0 ? 1 : -1];
}

function embedText(text: string, dimensions = 96): number[] {
  const vector = new Array<number>(dimensions).fill(0);
  const tokens = tokenize(text);

  for (const token of tokens) {
    const [bucket, sign] = hashToken(token, dimensions);
    vector[bucket] += sign;
  }

  const magnitude = Math.sqrt(
    vector.reduce((sum, value) => sum + value * value, 0),
  );
  if (magnitude === 0) {
    return vector;
  }

  return vector.map((value) => value / magnitude);
}

function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length || left.length === 0) {
    return 0;
  }

  const numerator = left.reduce(
    (sum, value, index) => sum + value * right[index],
    0,
  );
  const leftMagnitude = Math.sqrt(
    left.reduce((sum, value) => sum + value * value, 0),
  );
  const rightMagnitude = Math.sqrt(
    right.reduce((sum, value) => sum + value * value, 0),
  );

  if (leftMagnitude === 0 || rightMagnitude === 0) {
    return 0;
  }

  return numerator / (leftMagnitude * rightMagnitude);
}

function buildDistanceMap(
  archive: FamilyArchive,
  focusPersonId: string,
): Map<string, number> {
  const adjacency = new Map<string, string[]>();

  for (const person of archive.people) {
    adjacency.set(
      person.id,
      unique([...person.parentIds, ...person.childIds, ...person.spouseIds]),
    );
  }

  const distances = new Map<string, number>();
  const queue: Array<{ id: string; distance: number }> = [
    { id: focusPersonId, distance: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || distances.has(current.id)) {
      continue;
    }

    distances.set(current.id, current.distance);

    for (const neighbor of adjacency.get(current.id) ?? []) {
      if (!distances.has(neighbor) && current.distance < 2) {
        queue.push({ id: neighbor, distance: current.distance + 1 });
      }
    }
  }

  return distances;
}

export function queryArchiveMemories(
  archive: FamilyArchive,
  question: string,
  focusPersonId?: string,
  limit = 6,
): RetrievalResponse {
  const peopleById = new Map(
    archive.people.map((person) => [person.id, person]),
  );
  const rawQueryTerms = tokenize(question);
  const queryTerms = unique([
    ...rawQueryTerms,
    ...rawQueryTerms.map((term) => queryAliases[term]).filter(Boolean),
  ]).slice(0, 12);
  const distanceMap = focusPersonId
    ? buildDistanceMap(archive, focusPersonId)
    : new Map();
  const focusPersonName = focusPersonId
    ? peopleById.get(focusPersonId)
    : undefined;
  const queryVector = embedText(question);
  const expandedPersonIds = focusPersonId
    ? [...distanceMap.entries()]
        .filter(([, distance]) => distance <= 2)
        .map(([personId]) => personId)
    : [];

  const matches: RetrievalMatch[] = archive.stories
    .map((story) => {
      const person = peopleById.get(story.personId);
      const titleTerms = tokenize(story.title);
      const timedText = archive.media
        .filter((m) => story.mediaIds.includes(m.id))
        .map((m) => m.transcript?.text || "")
        .join(" ");
      const narrativeTerms = tokenize(`${story.narrative} ${timedText}`);
      const tagTerms = story.tags.map((tag) => tag.toLowerCase());
      const identityTerms = tokenize(
        person
          ? `${personName(person)} ${person.givenName} ${person.familyName} ${person.relationshipToYou || ""}`
          : "",
      );
      const photoTerms = archive.media
        .filter((m) => story.mediaIds.includes(m.id) && m.photo)
        .flatMap((m) =>
          tokenize(
            `${m.photo?.place || ""} ${m.photo?.takenAt || ""} ${m.photo?.people
              .map((t) => {
                const p = peopleById.get(t.personId);
                return p
                  ? `${p.givenName} ${p.familyName} ${p.relationshipToYou || ""}`
                  : "";
              })
              .join(" ")}`,
          ),
        );
      const storyTerms = new Set([
        ...titleTerms,
        ...narrativeTerms,
        ...tagTerms,
        ...identityTerms,
        ...photoTerms,
      ]);
      const matchedTerms = queryTerms.filter((term) => storyTerms.has(term));
      const matchedTags = story.tags.filter((tag) =>
        queryTerms.includes(tag.toLowerCase()),
      );
      const relationshipDistance =
        focusPersonId && distanceMap.has(story.personId)
          ? distanceMap.get(story.personId)!
          : null;

      let lexicalScore = matchedTerms.length * 8 + matchedTags.length * 5;
      if (matchedTerms.some((term) => titleTerms.includes(term))) {
        lexicalScore += 4;
      }

      let graphBoost = 0;
      if (focusPersonId && story.personId === focusPersonId) {
        graphBoost += 12;
      } else if (relationshipDistance === 1) {
        graphBoost += 6;
      } else if (relationshipDistance === 2) {
        graphBoost += 3;
      }

      const storyVector = embedText(
        `${story.title}\n${story.narrative}\n${story.tags.join(" ")}`,
      );
      const vectorScore = Math.max(
        cosineSimilarity(queryVector, storyVector),
        0,
      );
      let score = lexicalScore + graphBoost + vectorScore * 100;

      if (story.narrative.length > 280) {
        score += 1;
      }

      const reasons: string[] = [];

      if (matchedTerms.length > 0) {
        reasons.push(`Matched terms: ${matchedTerms.join(", ")}`);
      }

      if (matchedTags.length > 0) {
        reasons.push(`Matched tags: ${matchedTags.join(", ")}`);
      }

      if (focusPersonId && story.personId === focusPersonId) {
        reasons.push("Belongs directly to the selected family member.");
      } else if (relationshipDistance === 1) {
        reasons.push("Expanded through a direct family relationship hop.");
      } else if (relationshipDistance === 2) {
        reasons.push("Expanded through a second-hop family relationship.");
      }

      reasons.push("Vector similarity computed with local hashed embeddings.");

      return {
        storyId: story.id,
        personId: story.personId,
        personName: person ? personName(person) : "Unknown person",
        title: story.title,
        excerpt: excerpt(story.narrative),
        score: Math.round(score),
        relationshipDistance,
        matchedTags,
        matchedTerms,
        reasons,
        capturedAt: story.capturedAt,
        lexicalScore,
        vectorScore: Number(vectorScore.toFixed(4)),
        graphBoost,
        strategy: "hybrid-graph-vector:hashed-local-embedding",
      };
    })
    .filter((match) => match.matchedTerms.length > 0)
    .sort(
      (a, b) => b.score - a.score || b.capturedAt.localeCompare(a.capturedAt),
    )
    .slice(0, limit);

  return {
    question,
    focusPersonId,
    focusPersonName: focusPersonName ? personName(focusPersonName) : undefined,
    queryTerms,
    matches,
    strategy: "hybrid-graph-vector:hashed-local-embedding",
    expandedPersonIds,
  };
}
