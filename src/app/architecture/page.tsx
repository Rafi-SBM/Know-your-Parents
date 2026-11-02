import Link from "next/link";
import { MainHeader } from "@/components/main-header";

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans pb-20">
      <MainHeader />

      {/* GOOGLE RESEARCH HERO SECTION */}
      <section className="bg-[#202124] text-[#FFFFFF] py-16 px-4 md:px-8 border-b border-[#3C4043]">
        <div className="max-w-7xl mx-auto flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A73E8]/20 text-[#8AB4F8] text-xs font-mono font-semibold uppercase tracking-wider w-fit border border-[#8AB4F8]/30">
            Implementation notes
          </div>

          <h1 className="text-4xl md:text-6xl font-medium text-[#FFFFFF] max-w-4xl leading-tight">
            An open-source family memory system built beyond the chatbot.
          </h1>

          <p className="text-lg md:text-xl text-[#BDC1C6] max-w-3xl leading-relaxed">
            Know Your Parents demonstrates multimodal ingestion, durable archival storage, hybrid graph and vector retrieval, grounded agents, local inference and measurable safety behavior.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link href="/archive" className="google-btn-primary text-sm px-6 bg-[#1A73E8] hover:bg-[#1557B0]">
              Explore Live Demo
            </Link>
            <a
              href="https://github.com/Rafi-Luffy/Know-your-Parents"
              target="_blank"
              rel="noopener noreferrer"
              className="google-btn-secondary text-sm px-6 bg-[#3C4043] text-[#FFFFFF] border-[#3C4043] hover:bg-[#4A4E51]"
            >
              View GitHub Repository ↗
            </a>
            <Link href="/studio" className="google-btn-secondary text-sm px-6 bg-transparent text-[#BDC1C6] border-[#5F6368] hover:bg-[#3C4043]">
              Open AI Studio
            </Link>
          </div>
        </div>
      </section>

      {/* CORE ARCHITECTURE SECTIONS */}
      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 pt-12 flex flex-col gap-14">
        {/* 1. DURABLE ARCHIVE */}
        <section className="flex flex-col gap-6">
          <div className="border-b border-[#DADCE0] pb-4">
            <span className="text-xs font-mono text-[#1A73E8] font-semibold uppercase tracking-wider">Layer 01</span>
            <h2 className="text-3xl font-medium text-[#202124] pt-1">Durable Archival Storage</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <p className="text-base text-[#5F6368] leading-relaxed">
              Family archives require decades-long stability. The archive uses a versioned, portable JSON schema with SHA-256 integrity hashing, atomic temp-file swaps, and automatic snapshot backups. The format is designed so that families can inspect, export, or migrate their memories without vendor lock-in.
            </p>
            <div className="google-card bg-[#FFFFFF] font-mono text-xs text-[#202124] flex flex-col gap-2">
              <span className="text-[#1A73E8] font-bold">Storage Features:</span>
              <ul className="list-disc pl-4 space-y-1.5 text-[#5F6368]">
                <li>Versioned schema validation (<code className="bg-[#F1F3F4] px-1 rounded">schemaVersion: 1</code>)</li>
                <li>Atomic writes with temporary file swap & prune</li>
                <li>SHA-256 integrity verification file (<code className="bg-[#F1F3F4] px-1 rounded">integrity.json</code>)</li>
                <li>IndexedDB browser storage & local folder export pipeline</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 2. MULTIMODAL INGESTION */}
        <section className="flex flex-col gap-6">
          <div className="border-b border-[#DADCE0] pb-4">
            <span className="text-xs font-mono text-[#1A73E8] font-semibold uppercase tracking-wider">Layer 02</span>
            <h2 className="text-3xl font-medium text-[#202124] pt-1">Multimodal Ingestion Pipeline</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <p className="text-base text-[#5F6368] leading-relaxed">
              Real-world family materials arrive as audio recordings, handwritten notes, and old documents. The current local pipeline validates and preserves every upload, extracts text from text-like files, chunks it, and delegates audio or image extraction to the optional configured backend when available. Unsupported extraction is reported as a warning instead of being presented as completed.
            </p>
            <div className="google-card bg-[#FFFFFF] font-mono text-xs text-[#202124] flex flex-col gap-2">
              <span className="text-[#1A73E8] font-bold">Ingestion Stages:</span>
              <ul className="list-disc pl-4 space-y-1.5 text-[#5F6368]">
                <li>Upload & media validation</li>
                <li>Optional backend transcription for audio</li>
                <li>Optional backend OCR for scanned documents</li>
                <li>Sentence chunking & entity normalization</li>
                <li>Archive commit & source provenance attachment</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 3. HYBRID MEMORY */}
        <section className="flex flex-col gap-6">
          <div className="border-b border-[#DADCE0] pb-4">
            <span className="text-xs font-mono text-[#1A73E8] font-semibold uppercase tracking-wider">Layer 03</span>
            <h2 className="text-3xl font-medium text-[#202124] pt-1">Hybrid Vector & Graph Memory</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <p className="text-base text-[#5F6368] leading-relaxed">
              Standard keyword search alone misses relationship context. The current browser-safe engine combines hashed local embeddings, lexical term matches, story tags, and up to two relationship hops. The retrieval response exposes each component and its reasons so the ranking can be inspected rather than treated as a black box.
            </p>
            <div className="google-card bg-[#FFFFFF] font-mono text-xs text-[#202124] flex flex-col gap-2">
              <span className="text-[#1A73E8] font-bold">Scoring Formula:</span>
              <p className="text-[#202124] bg-[#F8F9FA] p-3 rounded-xl border border-[#DADCE0] font-semibold">
                Score = lexical matches + local cosine similarity + relationship boost
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
