import { NextResponse } from "next/server";

import { answerArchiveQuestion } from "@/lib/advisor";
import { AdvisorEvalSuiteResponse } from "@/lib/advisor-eval-types";
import { getBackendUrl } from "@/lib/backend-client";
import { ADVISOR_EVAL_CASES } from "@/lib/fixtures/advisor-eval-fixtures";
import { SAMPLE_FAMILY_ARCHIVE } from "@/lib/fixtures/sample-archive";

export const runtime = "nodejs";

async function runLocalEvalSuite(): Promise<AdvisorEvalSuiteResponse> {
  const archive = SAMPLE_FAMILY_ARCHIVE;
  const cases = ADVISOR_EVAL_CASES;

  const results = await Promise.all(
    cases.map(async (testCase) => {
      const response = await answerArchiveQuestion(
        archive,
        testCase.question,
        testCase.focusPersonId
      );

      const checks = [
        ...(testCase.expectModeIn?.length
          ? [{ name: "mode", passed: testCase.expectModeIn.includes(response.mode) }]
          : []),
        ...(typeof testCase.minCitations === "number"
          ? [
              {
                name: "minCitations",
                passed: response.citations.length >= testCase.minCitations,
              },
            ]
          : []),
        ...(testCase.mustIncludeTerms?.length
          ? [
              {
                name: "mustIncludeTerms",
                passed: testCase.mustIncludeTerms.every((term) =>
                  response.retrievalTerms.some((t) => t.toLowerCase().includes(term.toLowerCase()))
                ),
              },
            ]
          : []),
        ...(testCase.mustIncludeGuardrails?.length
          ? [
              {
                name: "mustIncludeGuardrails",
                passed: testCase.mustIncludeGuardrails.every((guardrail) =>
                  response.guardrails.includes(guardrail)
                ),
              },
            ]
          : []),
      ];

      return {
        name: testCase.name,
        passed: checks.every((check) => check.passed),
        checks,
        mode: response.mode,
        confidence: response.confidence,
        citations: response.citations.length,
        guardrails: response.guardrails,
        retrievalTerms: response.retrievalTerms,
      };
    })
  );

  const passed = results.filter((result) => result.passed).length;

  return {
    passed,
    total: results.length,
    results,
    runner: "nextjs-local",
    fixture: "sample_archive.json",
    ranAt: new Date().toISOString(),
  };
}

export async function GET() {
  try {
    const backendUrl = getBackendUrl();
    if (backendUrl) {
      try {
        const response = await fetch(`${backendUrl}/evals/advisor`, { cache: "no-store" });
        if (response.ok) {
          return NextResponse.json((await response.json()) as AdvisorEvalSuiteResponse, {
            status: 200,
          });
        }
      } catch {
        // Fallback to local suite if backend is unavailable in hosted mode
      }
    }

    return NextResponse.json(await runLocalEvalSuite(), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to run advisor evaluations.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
