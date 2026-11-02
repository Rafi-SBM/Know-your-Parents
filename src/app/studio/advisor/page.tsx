import { StudioNav } from "@/components/studio-nav";
import { readArchive } from "@/lib/archive-storage";
import { answerArchiveQuestion } from "@/lib/advisor";

interface StudioAdvisorPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function StudioAdvisorPage({ searchParams }: StudioAdvisorPageProps) {
  const { q } = await searchParams;
  const question = q?.trim() || "Enter a question about this archive.";

  const { archive } = await readArchive();
  const advisorResponse = await answerArchiveQuestion(archive, question);

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Google Gemini Agent Grounding</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              Grounded Archive Assistant & Refusal Guardrails
            </h1>
            <p className="text-sm text-[#BDC1C6] pt-1">
              Inspect grounded agent execution traces, refusal checks, citation chains, and confidence scoring.
            </p>
          </div>
        </div>

        {/* QUESTION FORM */}
        <form method="GET" action="/studio/advisor" className="flex items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={question}
            placeholder="Ask question to test agent grounding and refusal..."
            className="google-input font-sans text-sm flex-1 bg-[#292A2D] text-[#FFFFFF] border-[#3C4043]"
          />
          <button type="submit" className="google-btn-primary text-sm px-6 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA]">
            Ask Assistant
          </button>
        </form>

        {/* AGENT RESPONSE & TRACE DISPLAY */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8AB4F8]">Assistant Output</span>
                <span className={`text-xs font-mono font-semibold px-3 py-1 rounded-full ${advisorResponse.mode === "refusal" ? "bg-[#FCE8E6] text-[#D93025]" : "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40"}`}>
                  Mode: {advisorResponse.mode.toUpperCase()}
                </span>
              </div>

              <div className="text-base text-[#FFFFFF] leading-relaxed font-sans bg-[#202124] p-4 rounded-xl border border-[#3C4043]">
                {advisorResponse.answer}
              </div>

              {/* CITATIONS */}
              {advisorResponse.citations.length > 0 && (
                <div className="flex flex-col gap-2 pt-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8AB4F8]">Citations & Evidence ({advisorResponse.citations.length})</span>
                  <div className="flex flex-col gap-2">
                    {advisorResponse.citations.map((c) => (
                      <div key={c.storyId} className="text-xs bg-[#202124] p-3 rounded-lg border border-[#3C4043] flex flex-col gap-1">
                        <span className="font-semibold text-[#8AB4F8]">{c.title} ({c.storyId})</span>
                        <p className="text-[#BDC1C6] italic">“{c.excerpt}”</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AGENT TRACE DETAILS */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
              <span className="text-xs font-mono text-[#8AB4F8] uppercase tracking-wider font-bold">Agent Execution Trace</span>

              <div className="flex flex-col gap-3 text-xs font-mono">
                <div className="flex justify-between border-b border-[#3C4043] pb-2">
                  <span className="text-[#BDC1C6]">Confidence Score:</span>
                  <span className="font-bold text-[#81C995] uppercase">{advisorResponse.confidence}</span>
                </div>

                <div className="flex flex-col gap-1 border-b border-[#3C4043] pb-2">
                  <span className="text-[#BDC1C6]">Guardrails Triggered:</span>
                  <span className="text-[#FFFFFF] font-bold">
                    {advisorResponse.guardrails.length > 0 ? advisorResponse.guardrails.join(", ") : "None (Clean Execution)"}
                  </span>
                </div>

                <div className="flex flex-col gap-1 border-b border-[#3C4043] pb-2">
                  <span className="text-[#BDC1C6]">Retrieval Terms Extracted:</span>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {advisorResponse.retrievalTerms.map((t) => (
                      <span key={t} className="bg-[#202124] text-[#8AB4F8] px-2 py-0.5 rounded text-[10px] border border-[#3C4043]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-1 text-[11px] text-[#BDC1C6]">
                  <span>Generation mode: {advisorResponse.mode}</span>
                  <span className="text-[#81C995]">Evidence citations: {advisorResponse.citations.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
