export interface AdvisorCitation {
  storyId: string;
  personId: string;
  personName: string;
  title: string;
  excerpt: string;
  score: number;
}

export interface AdvisorStage {
  stage: "reflect" | "retrieve" | "draft" | "guardrails" | "finalize";
  status: "completed" | "skipped";
  summary: string;
}

export interface AdvisorMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AdvisorResponse {
  question: string;
  focusPersonId?: string;
  focusPersonName?: string;
  mode: "template" | "ollama" | "refusal";
  answer: string;
  citations: AdvisorCitation[];
  guardrails: string[];
  retrievalTerms: string[];
  confidence: "low" | "medium" | "high";
  stages?: AdvisorStage[];
  retrievalStrategy?: string;
}
