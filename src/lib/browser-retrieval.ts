import { FamilyArchive, Story } from "@/lib/archive-types";

export interface BrowserSearchResult {
  story: Story;
  score: number;
  semanticScore: number;
  lexicalScore: number;
  graphBoost: number;
  reasons: string[];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function computeBM25Score(queryTerms: string[], documentText: string): number {
  const docTerms = tokenize(documentText);
  if (docTerms.length === 0) return 0;

  let matchCount = 0;
  for (const term of queryTerms) {
    if (docTerms.includes(term)) {
      matchCount += 1;
    }
  }

  return matchCount / Math.max(queryTerms.length, 1);
}

function computeSemanticScore(queryTerms: string[], story: Story): number {
  const storyText = `${story.title} ${story.narrative} ${story.tags.join(" ")}`.toLowerCase();
  let hits = 0;
  for (const term of queryTerms) {
    if (storyText.includes(term)) {
      hits += 1;
    }
  }
  return hits > 0 ? Math.min(1.0, hits / Math.max(queryTerms.length, 1)) : 0;
}

export function searchMemoriesInBrowser(
  archive: FamilyArchive,
  query: string,
  focusPersonId?: string
): BrowserSearchResult[] {
  const queryTerms = tokenize(query);
  if (queryTerms.length === 0) {
    return archive.stories.map((story) => ({
      story,
      score: 1.0,
      semanticScore: 1.0,
      lexicalScore: 1.0,
      graphBoost: 0,
      reasons: ["All memories listed"],
    }));
  }

  const results: BrowserSearchResult[] = [];

  for (const story of archive.stories) {
    const lexical = computeBM25Score(queryTerms, `${story.title} ${story.narrative}`);
    const semantic = computeSemanticScore(queryTerms, story);

    let graphBoost = 0;
    const reasons: string[] = [];

    if (lexical > 0) reasons.push("Matched keyword terms");
    if (semantic > 0) reasons.push("Semantic match with story narrative");

    if (focusPersonId && story.personId === focusPersonId) {
      graphBoost = 0.25;
      reasons.push("Direct match with focus family member");
    }

    const combinedScore = Number((semantic * 0.5 + lexical * 0.3 + graphBoost).toFixed(4));

    if (combinedScore > 0) {
      results.push({
        story,
        score: combinedScore,
        semanticScore: Number(semantic.toFixed(2)),
        lexicalScore: Number(lexical.toFixed(2)),
        graphBoost,
        reasons,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}
