import { StudioNav } from "@/components/studio-nav";
import { ADVISOR_EVAL_CASES } from "@/lib/fixtures/advisor-eval-fixtures";
import { SAMPLE_FAMILY_ARCHIVE } from "@/lib/fixtures/sample-archive";
import { answerArchiveQuestion } from "@/lib/advisor";

export const dynamic = "force-dynamic";

export default async function StudioEvalsPage() {
  const archive = SAMPLE_FAMILY_ARCHIVE;
  const cases = ADVISOR_EVAL_CASES;

  const evalResults = await Promise.all(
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
        question: testCase.question,
        passed: checks.every((c) => c.passed),
        checks,
        mode: response.mode,
        citations: response.citations.length,
        guardrails: response.guardrails,
      };
    })
  );

  const passedCount = evalResults.filter((r) => r.passed).length;
  const passRate = evalResults.length === 0 ? 0 : Math.round((passedCount / evalResults.length) * 100);

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Google Cloud Testing Suite</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              Evaluation Dashboard & Refusal Verification
            </h1>
            <p className="text-sm text-[#BDC1C6] pt-1">
              Automated fixture tests verifying refusal guardrails, citation coverage, date preservation, and retrieval grounding.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-mono font-bold bg-[#81C995]/20 text-[#81C995] px-4 py-2 rounded-full border border-[#81C995]/40">
              Pass Rate: {passedCount} / {evalResults.length} ({passRate}%)
            </span>
          </div>
        </div>

        {/* TEST CASES RESULTS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {evalResults.map((result, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8AB4F8]">
                  Case #{idx + 1}: {result.name}
                </span>
                <span className={`text-xs font-bold font-mono px-3 py-1 rounded-full ${result.passed ? "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40" : "bg-[#FCE8E6] text-[#D93025]"}`}>
                  {result.passed ? "PASSED ✓" : "FAILED ✗"}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs text-[#BDC1C6] font-mono">Test Question:</span>
                <p className="italic text-sm text-[#FFFFFF] bg-[#202124] p-3 rounded-xl border border-[#3C4043]">
                  “{result.question}”
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs font-mono bg-[#202124] p-3 rounded-xl border border-[#3C4043]">
                <div>
                  <span className="text-[#BDC1C6]">Mode:</span>
                  <p className="font-bold text-[#FFFFFF] uppercase">{result.mode}</p>
                </div>
                <div>
                  <span className="text-[#BDC1C6]">Citations:</span>
                  <p className="font-bold text-[#FFFFFF]">{result.citations}</p>
                </div>
                <div>
                  <span className="text-[#BDC1C6]">Guardrails:</span>
                  <p className="font-bold text-[#81C995]">{result.guardrails.length > 0 ? result.guardrails.join(",") : "None"}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
