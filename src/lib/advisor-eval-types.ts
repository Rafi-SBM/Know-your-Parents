export interface AdvisorEvalCheck {
  name: string;
  passed: boolean;
}

export interface AdvisorEvalResult {
  name: string;
  passed: boolean;
  checks: AdvisorEvalCheck[];
  mode: "template" | "ollama" | "refusal";
  confidence: "low" | "medium" | "high";
  citations: number;
  guardrails: string[];
  retrievalTerms: string[];
}

export interface AdvisorEvalSuiteResponse {
  passed: number;
  total: number;
  results: AdvisorEvalResult[];
  runner: string;
  fixture: string;
  ranAt: string;
}
