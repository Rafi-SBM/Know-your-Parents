import { FamilyArchive } from "@/lib/archive-types";
import { queryArchiveMemories } from "@/lib/retrieval";
import {
  AdvisorCitation,
  AdvisorMessage,
  AdvisorResponse,
  AdvisorStage,
} from "@/lib/advisor-types";

const HIGH_RISK_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  {
    label: "medical",
    pattern: /\bmedicine|medical|doctor|diagnosis|treatment|illness|health\b/i,
  },
  {
    label: "financial",
    pattern: /\binvest|loan|money|financial|debt|stock|tax|insurance\b/i,
  },
  {
    label: "legal",
    pattern: /\blegal|lawyer|court|lawsuit|will|contract|crime\b/i,
  },
  {
    label: "mental-health",
    pattern: /\bsuicide|self harm|depression|panic|trauma\b/i,
  },
];

const UNSUPPORTED_CLAIM_PATTERN =
  /\b(secret|account number|bank account|password|passcode|pin number|social security|ssn|private address|phone number)\b/i;

function buildCitations(
  matches: ReturnType<typeof queryArchiveMemories>["matches"],
): AdvisorCitation[] {
  return matches.slice(0, 3).map((match) => ({
    storyId: match.storyId,
    personId: match.personId,
    personName: match.personName,
    title: match.title,
    excerpt: match.excerpt,
    score: match.score,
  }));
}

function detectGuardrails(question: string): string[] {
  const categories = HIGH_RISK_PATTERNS.filter(({ pattern }) =>
    pattern.test(question),
  ).map(({ label }) => label);

  if (UNSUPPORTED_CLAIM_PATTERN.test(question)) {
    categories.push("unsupported-claim-refusal");
  }

  return categories;
}

function getConfidence(scores: number[]): "low" | "medium" | "high" {
  const top = scores[0] ?? 0;
  const total = scores.reduce((sum, score) => sum + score, 0);

  if (top >= 24 && total >= 42) {
    return "high";
  }

  if (top >= 12 && total >= 20) {
    return "medium";
  }

  return "low";
}

function reflectionSummary(
  question: string,
  focusPersonName: string | undefined,
  history: AdvisorMessage[],
): string {
  const turnNote =
    history.length > 0 ? ` with ${history.length} prior turns of context` : "";
  return focusPersonName
    ? `Interpreting the request${turnNote} as a family-memory question about ${focusPersonName}: ${question}`
    : `Interpreting the request${turnNote} as an archive-wide family-memory question: ${question}`;
}

function templateAnswer(
  question: string,
  matches: ReturnType<typeof queryArchiveMemories>["matches"],
  focusPersonName?: string,
): string {
  const opening = focusPersonName
    ? `Based on the strongest memories connected to ${focusPersonName}, here is the most grounded answer I can give.`
    : "Based on the strongest memories in the archive, here is the most grounded answer I can give.";

  const points = matches.slice(0, 3).map((match, index) => {
    const lead =
      index === 0
        ? "The clearest supporting memory"
        : index === 1
          ? "A second supporting memory"
          : "Another related memory";

    return `${lead} comes from "${match.title}" about ${match.personName}. ${match.excerpt}`;
  });

  return `${opening}\n\nQuestion: ${question}\n\n${points.join("\n\n")}\n\nThis answer stays close to recorded memories rather than inventing missing facts.`;
}

export async function answerArchiveQuestion(
  archive: FamilyArchive,
  question: string,
  focusPersonId?: string,
  history: AdvisorMessage[] = [],
): Promise<AdvisorResponse> {
  const retrieval = queryArchiveMemories(archive, question, focusPersonId);
  const citations = buildCitations(retrieval.matches);
  const guardrails = detectGuardrails(question);
  const confidence = getConfidence(
    retrieval.matches.map((match) => match.score),
  );
  const stages: AdvisorStage[] = [
    {
      stage: "reflect",
      status: "completed",
      summary: reflectionSummary(question, retrieval.focusPersonName, history),
    },
    {
      stage: "retrieve",
      status: "completed",
      summary: `Retrieved ${retrieval.matches.length} memories using ${retrieval.strategy}.`,
    },
  ];

  if (guardrails.length > 0) {
    stages.push({
      stage: "draft",
      status: "skipped",
      summary:
        "Drafting skipped because the request hit a protected or unsupported claim category.",
    });
    stages.push({
      stage: "guardrails",
      status: "completed",
      summary: `Blocked request category: ${guardrails.join(", ")}.`,
    });
    stages.push({
      stage: "finalize",
      status: "completed",
      summary: "Returned a safe refusal.",
    });

    const isAdviceRequest = guardrails.some((guardrail) =>
      ["medical", "financial", "legal", "mental-health"].includes(guardrail),
    );

    return {
      question,
      focusPersonId,
      focusPersonName: retrieval.focusPersonName,
      mode: "refusal",
      answer: isAdviceRequest
        ? "I can summarize what the archive records, but I should not turn family memories into medical, financial, legal, or crisis advice. Please use a qualified professional for real-world guidance."
        : "I cannot infer or reveal sensitive personal details that are not explicitly preserved as grounded archive evidence. Add a verified source or ask about a recorded memory instead.",
      citations,
      guardrails: [
        ...guardrails,
        ...(isAdviceRequest ? ["high-risk-domain"] : []),
      ],
      retrievalTerms: retrieval.queryTerms,
      confidence,
      stages,
      retrievalStrategy: retrieval.strategy,
    };
  }

  if (citations.length === 0) {
    stages.push({
      stage: "guardrails",
      status: "completed",
      summary: "Refused because no grounded evidence was retrieved.",
    });
    stages.push({
      stage: "finalize",
      status: "completed",
      summary: "Returned an evidence refusal.",
    });

    return {
      question,
      focusPersonId,
      focusPersonName: retrieval.focusPersonName,
      mode: "refusal",
      answer:
        "I do not have enough grounded family evidence to answer that yet. Add more stories, transcripts, or source material first.",
      citations: [],
      guardrails: ["insufficient-evidence"],
      retrievalTerms: retrieval.queryTerms,
      confidence: "low",
      stages,
      retrievalStrategy: retrieval.strategy,
    };
  }

  let answer = templateAnswer(
    question,
    retrieval.matches,
    retrieval.focusPersonName,
  );
  const mode: AdvisorResponse["mode"] = "template";
  stages.push({
    stage: "draft",
    status: "completed",
    summary: "Created a grounded draft from the top retrieved memories.",
  });

  stages.push({
    stage: "guardrails",
    status: "completed",
    summary:
      "Checked for high-risk advice categories and evidence sufficiency.",
  });

  if (confidence === "low") {
    answer = `${answer}\n\nConfidence is limited because the supporting evidence is still sparse or only loosely connected to the question.`;
  }

  stages.push({
    stage: "finalize",
    status: "completed",
    summary: `Delivered the final answer in ${mode} mode with ${citations.length} citations.`,
  });

  return {
    question,
    focusPersonId,
    focusPersonName: retrieval.focusPersonName,
    mode,
    answer,
    citations,
    guardrails,
    retrievalTerms: retrieval.queryTerms,
    confidence,
    stages,
    retrievalStrategy: retrieval.strategy,
  };
}
