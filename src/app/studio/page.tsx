import Link from "next/link";
import { StudioNav } from "@/components/studio-nav";
import { readArchive } from "@/lib/archive-storage";

export const dynamic = "force-dynamic";

export default async function StudioHomePage() {
  const { archive, integrityCheckPassed } = await readArchive();
  const isHosted = process.env.VERCEL || process.env.NODE_ENV === "production";
  const ollamaConfigured = Boolean(process.env.OLLAMA_URL?.trim());

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {/* DEV WARNING BANNER */}
        <div className="p-4 bg-[#8AB4F8]/10 border border-[#8AB4F8]/30 rounded-xl text-[#8AB4F8] text-sm flex items-start gap-3">
          <span className="text-lg">⚡</span>
          <div>
            <p className="font-mono font-bold">Google AI Studio & Cloud Console Developer Workspace</p>
            <p className="text-xs text-[#BDC1C6] pt-0.5 font-sans">
              Exposes experimental ingestion pipelines, Cypher graph traversal, vector scoring, and evaluation tools. Intended for engineers and technical evaluators.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">System Pipeline Status</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              AI Infrastructure Monitor
            </h1>
          </div>
          <Link href="/architecture" className="google-btn-primary text-sm bg-[#8AB4F8] text-[#202124] hover:bg-[#AECBFA] font-bold">
            Read Architecture Case Study
          </Link>
        </div>

        {/* SYSTEM STATUS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Archive Storage",
              status: integrityCheckPassed ? "Verified" : "Review",
              badgeClass: integrityCheckPassed ? "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40" : "bg-[#FDE293]/20 text-[#FDE293] border border-[#FDE293]/40",
              desc: `${archive.people.length} people, ${archive.stories.length} stories, and ${archive.media.length} media records loaded from local storage.`
            },
            {
              title: "Local Ollama LLM",
              status: ollamaConfigured ? "Configured" : "Optional",
              badgeClass: ollamaConfigured ? "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40" : "bg-[#FDE293]/20 text-[#FDE293] border border-[#FDE293]/40",
              desc: ollamaConfigured ? "The advisor can use the configured Ollama endpoint when it responds." : `No Ollama endpoint configured; local deterministic answers remain available${isHosted ? " in hosted mode" : ""}.`
            },
            {
              title: "Whisper Audio STT",
              status: isHosted ? "Backend optional" : "Backend optional",
              badgeClass: "bg-[#FDE293]/20 text-[#FDE293] border border-[#FDE293]/40",
              desc: "Audio files are preserved locally; transcription is used when the configured AI backend is available."
            },
            {
              title: "PaddleOCR Engine",
              status: "Backend optional",
              badgeClass: "bg-[#FDE293]/20 text-[#FDE293] border border-[#FDE293]/40",
              desc: "Image and PDF files are preserved locally; OCR is used when the configured AI backend is available."
            },
            {
              title: "Vector Storage",
              status: "Local ranker",
              badgeClass: "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40",
              desc: `Keyword and relationship retrieval is ready across ${archive.stories.length} stored stories.`
            },
            {
              title: "Family Graph",
              status: `${archive.people.length} nodes`,
              badgeClass: "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40",
              desc: "In-memory 2-hop relationship graph traversal."
            },
            {
              title: "Refusal Guardrails",
              status: "Active",
              badgeClass: "bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40",
              desc: "Medical advice & unsupported family claim refusals."
            },
            {
              title: "Evaluation Suite",
              status: "Fixture isolated",
              badgeClass: "bg-[#FDE293]/20 text-[#FDE293] border border-[#FDE293]/40",
              desc: "Regression cases run against explicit test fixtures and never seed or appear in the family archive."
            }
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-[#FFFFFF]">{item.title}</h3>
                <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${item.badgeClass}`}>
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-[#BDC1C6] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* LAB MODULE CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <Link href="/studio/ingestion" className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] hover:border-[#8AB4F8] flex flex-col gap-3 transition-colors">
            <span className="text-xl">📥</span>
            <h3 className="font-mono font-bold text-lg text-[#8AB4F8]">Ingestion Studio</h3>
            <p className="text-xs text-[#BDC1C6]">
              Inspect raw file uploads, speech-to-text, OCR, chunking, and metadata normalization traces.
            </p>
          </Link>

          <Link href="/studio/graph" className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] hover:border-[#8AB4F8] flex flex-col gap-3 transition-colors">
            <span className="text-xl">🕸️</span>
            <h3 className="font-mono font-bold text-lg text-[#8AB4F8]">Family Graph Studio</h3>
            <p className="text-xs text-[#BDC1C6]">
              Traverse people nodes, relationship edges, media provenance, and 2-hop graph expansions.
            </p>
          </Link>

          <Link href="/studio/retrieval" className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] hover:border-[#8AB4F8] flex flex-col gap-3 transition-colors">
            <span className="text-xl">⚡</span>
            <h3 className="font-mono font-bold text-lg text-[#8AB4F8]">Hybrid Retrieval Studio</h3>
            <p className="text-xs text-[#BDC1C6]">
              Break down semantic similarity scores, lexical BM25 matching, and relationship reranking weights.
            </p>
          </Link>

          <Link href="/studio/advisor" className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] hover:border-[#8AB4F8] flex flex-col gap-3 transition-colors">
            <span className="text-xl">🛡️</span>
            <h3 className="font-mono font-bold text-lg text-[#8AB4F8]">Archive Assistant Studio</h3>
            <p className="text-xs text-[#BDC1C6]">
              Test grounded archive responses, inspect citation chains, and verify refusal guardrails.
            </p>
          </Link>

          <Link href="/studio/evals" className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] hover:border-[#8AB4F8] flex flex-col gap-3 transition-colors">
            <span className="text-xl">🧪</span>
            <h3 className="font-mono font-bold text-lg text-[#8AB4F8]">Evaluation Dashboard</h3>
            <p className="text-xs text-[#BDC1C6]">
              Run fixture-based regression tests, citation coverage audits, and refusal verification checks.
            </p>
          </Link>

          <Link href="/architecture" className="p-6 rounded-2xl bg-[#1A73E8] text-[#FFFFFF] flex flex-col gap-3 hover:bg-[#1557B0] transition-colors">
            <span className="text-xl">📜</span>
            <h3 className="font-mono font-bold text-lg text-[#FFFFFF]">Architecture Case Study</h3>
            <p className="text-xs text-[#E8F0FE]">
              Recruiter-facing architectural documentation detailing system design decisions and trade-offs.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
