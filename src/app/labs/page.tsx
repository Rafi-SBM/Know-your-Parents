import Link from "next/link";
import { MainHeader } from "@/components/main-header";

export default function LabsOverviewPage() {
  const labModules = [
    {
      title: "Multimodal Ingestion Lab",
      href: "/studio/ingestion",
      desc: "Test speech-to-text transcription (faster-whisper), document OCR (PaddleOCR/Tesseract), chunking, and metadata parsing.",
      tag: "Ingestion & OCR",
    },
    {
      title: "Kinship Graph Studio",
      href: "/studio/graph",
      desc: "Inspect 2-hop kinship relational trees, parent-child edges, and GraphRAG lineage depth.",
      tag: "GraphRAG & Cypher",
    },
    {
      title: "Hybrid Search Inspector",
      href: "/studio/retrieval",
      desc: "Inspect multi-vector candidates across Cosine Semantic (50%), BM25 Lexical (30%), and Kinship Boost (20%).",
      tag: "Hybrid Vector + BM25",
    },
    {
      title: "Agent Execution Inspector",
      href: "/studio/advisor",
      desc: "Trace step-by-step agent reasoning logs, refusal guardrail triggers, and grounded evidence citations.",
      tag: "LangGraph & Refusals",
    },
    {
      title: "Automated Evaluation Suite",
      href: "/studio/evals",
      desc: "Run 6 automated regression test cases verifying refusal accuracy and evidence grounding.",
      tag: "100% Pass Fixtures",
    },
  ];

  return (
    <div className="min-h-screen bg-[#1F2421] text-[#FBF8F2] flex flex-col font-sans pb-20">
      <MainHeader />

      <main className="max-w-6xl mx-auto w-full px-4 md:px-8 pt-12 flex flex-col gap-10">
        <div className="flex flex-col gap-3 border-b border-[#394239] pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCE9E3]/20 text-[#A7D1C1] text-xs font-mono font-semibold uppercase tracking-wider w-fit">
            Developer & Engineering Labs
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-medium text-[#FFFDF9]">
            AI Infrastructure & Inspection Console
          </h1>
          <p className="text-sm md:text-base text-[#B5BAB5] max-w-3xl">
            Inspect the underlying local inference models, multimodal ingestion traces, GraphRAG lineage traversal, and evaluation quality gates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {labModules.map((m) => (
            <Link key={m.title} href={m.href} className="p-6 rounded-2xl bg-[#1B221E] border border-[#394239] hover:border-[#A7D1C1] transition-all flex flex-col justify-between gap-4 group">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#A7D1C1]">{m.tag}</span>
                  <span className="text-xs text-[#B5BAB5] group-hover:translate-x-1 transition-transform">→</span>
                </div>
                <h3 className="font-serif font-semibold text-xl text-[#FFFDF9] group-hover:text-[#A7D1C1] transition-colors">{m.title}</h3>
                <p className="text-xs text-[#B5BAB5] leading-relaxed">{m.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
