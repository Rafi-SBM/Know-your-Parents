import { StudioNav } from "@/components/studio-nav";
import { readArchive } from "@/lib/archive-storage";
import { queryArchiveMemories } from "@/lib/retrieval";

interface StudioRetrievalPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function StudioRetrievalPage({ searchParams }: StudioRetrievalPageProps) {
  const { q } = await searchParams;
  const queryText = q?.trim() || "Enter a query to inspect retrieval.";

  const { archive } = await readArchive();
  const retrievalResult = await queryArchiveMemories(archive, queryText);

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Google Search Quality Inspector</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              Hybrid Vector, Lexical & Graph Retrieval
            </h1>
            <p className="text-sm text-[#BDC1C6] pt-1">
              Inspect multi-component retrieval scoring: Cosine Semantic Similarity + BM25 Lexical + Graph Relationship Traversal.
            </p>
          </div>
        </div>

        {/* QUERY INPUT FORM */}
        <form method="GET" action="/studio/retrieval" className="flex items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={queryText}
            placeholder="Test query..."
            className="google-input font-mono text-sm flex-1 bg-[#292A2D] text-[#FFFFFF] border-[#3C4043]"
          />
          <button type="submit" className="google-btn-primary text-sm px-6 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA]">
            Execute Retrieval
          </button>
        </form>

        {/* SCORES BREAKDOWN RESULTS */}
        <div className="flex flex-col gap-6">
          <h2 className="text-xl font-mono font-medium text-[#FFFFFF]">
            Ranked Memory Candidates ({retrievalResult.matches.length})
          </h2>

          <div className="flex flex-col gap-4">
            {retrievalResult.matches.map((item, idx) => (
              <div key={item.storyId} className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#8AB4F8] text-[#202124] font-mono text-xs font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <h3 className="font-semibold text-lg text-[#FFFFFF]">{item.title}</h3>
                  </div>
                  <span className="text-sm font-mono font-bold text-[#81C995] bg-[#81C995]/20 px-3 py-1 rounded-full border border-[#81C995]/40">
                    Total Score: {item.score}
                  </span>
                </div>

                <p className="text-sm text-[#BDC1C6] leading-relaxed italic bg-[#202124] p-3.5 rounded-xl border border-[#3C4043]">
                  “{item.excerpt}”
                </p>

                {/* COMPONENT SCORE BREAKDOWN BAR */}
                <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#3C4043] text-xs font-mono">
                  <div className="flex flex-col gap-1">
                    <span className="text-[#BDC1C6]">Vector Similarity</span>
                    <span className="font-bold text-[#8AB4F8]">{item.vectorScore}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[#BDC1C6]">Lexical Score</span>
                    <span className="font-bold text-[#8AB4F8]">{item.lexicalScore}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[#BDC1C6]">Graph Boost</span>
                    <span className="font-bold text-[#81C995]">+{item.graphBoost}</span>
                  </div>
                </div>

                <div className="text-xs text-[#8AB4F8] font-mono bg-[#202124] p-2.5 rounded-lg border border-[#3C4043]">
                  Reasons: {item.reasons.join(" • ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
