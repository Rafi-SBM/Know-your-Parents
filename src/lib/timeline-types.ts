export interface TimelineEvent {
  id: string;
  personId: string;
  personName: string;
  title: string;
  approximateDate: string;
  normalizedDate?: string;
  confidence: "low" | "medium" | "high";
  sourceStoryId: string;
  sourceStoryTitle: string;
  evidence: string;
  place?: string;
  tags: string[];
  normalizationMethod?: "heuristic" | "ollama";
}

export interface TimelineResponse {
  focusPersonId?: string;
  focusPersonName?: string;
  events: TimelineEvent[];
}
