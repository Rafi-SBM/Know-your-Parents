"use client";

import { useCallback, useEffect, useState } from "react";
import { AdvisorEvalSuiteResponse } from "@/lib/advisor-eval-types";

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; details?: string };
    return [data.error, data.details].filter(Boolean).join(" ");
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export function EvalDashboard() {
  const [result, setResult] = useState<AdvisorEvalSuiteResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const runEvals = useCallback(async () => {
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/evals/advisor", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as AdvisorEvalSuiteResponse;
      setResult(data);
      setMessage(
        `${data.passed}/${data.total} advisor evals passed using ${data.runner}.`
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to run advisor evals.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    void runEvals();
  }, [runEvals]);

  return (
    <div className="flex flex-col gap-6 text-[#FFFFFF]">
      <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
          <div>
            <p className="text-xs font-mono text-[#8AB4F8]">Eval Dashboard</p>
            <h3 className="font-semibold text-lg text-[#FFFFFF]">Automated Refusal & Grounding Suite</h3>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40">
            {result ? `${result.passed}/${result.total} Passing` : "Awaiting Run"}
          </span>
        </div>

        <p className="text-xs text-[#BDC1C6]">
          These fixture checks verify refusal behavior, citation coverage, and retrieval-term grounding.
        </p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs font-mono text-[#8AB4F8]">
            {result ? result.runner : "Running local advisor suite..."}
          </span>
          <button
            type="button"
            onClick={() => void runEvals()}
            disabled={busy}
            className="google-btn-primary text-xs px-5 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA] disabled:opacity-50 min-h-[38px]"
          >
            {busy ? "Running evals..." : "Re-run Evals"}
          </button>
        </div>
      </div>

      {message ? (
        <p className="text-xs font-mono text-[#81C995] bg-[#202124] p-3 rounded-xl border border-[#3C4043]">
          {message}
        </p>
      ) : null}

      {result ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Pass Rate</span>
              <span className="text-2xl font-mono font-bold text-[#81C995]">
                {Math.round((result.passed / Math.max(result.total, 1)) * 100)}%
              </span>
              <p className="text-[11px] text-[#BDC1C6]">{result.passed} passing checks across grounded fixtures.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Fixture</span>
              <span className="text-sm font-mono font-bold text-[#8AB4F8] truncate">{result.fixture}</span>
              <p className="text-[11px] text-[#BDC1C6]">Repeatable local archive cases.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Last Run</span>
              <span className="text-xs font-mono font-bold text-[#FFFFFF]">{new Date(result.ranAt).toLocaleTimeString()}</span>
              <p className="text-[11px] text-[#BDC1C6]">Verified regression test run.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {result.results.map((c) => (
              <div key={c.name} className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#8AB4F8]">{c.name}</span>
                  <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${c.passed ? "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40" : "bg-[#FCE8E6] text-[#D93025]"}`}>
                    {c.passed ? "PASSED ✓" : "FAILED ✗"}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#BDC1C6] pt-1">
                  <span>Citations: {c.citations}</span>
                  <span>Guardrails: {c.guardrails.join(", ") || "None"}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
