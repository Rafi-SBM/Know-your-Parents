export interface RetrievalMatch {
  storyId: string;
  personId: string;
  personName: string;
  title: string;
  excerpt: string;
  score: number;
  relationshipDistance: number | null;
  matchedTags: string[];
  matchedTerms: string[];
  reasons: string[];
  capturedAt: string;
  lexicalScore?: number;
  vectorScore?: number;
  graphBoost?: number;
  strategy?: string;
}

export interface RetrievalResponse {
  question: string;
  focusPersonId?: string;
  focusPersonName?: string;
  queryTerms: string[];
  matches: RetrievalMatch[];
  strategy?: string;
  expandedPersonIds?: string[];
}
