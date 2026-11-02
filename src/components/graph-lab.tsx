"use client";

import { useEffect, useState } from "react";
import { GraphResponse } from "@/lib/graph-types";

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; details?: string };
    return [data.error, data.details].filter(Boolean).join(" ");
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export function GraphLab() {
  const [result, setResult] = useState<GraphResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void loadGraph();
  }, []);

  async function loadGraph() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/graph", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as GraphResponse;
      setResult(data);
      setMessage("Family graph synthesized from archive relationships.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to load family graph."
      );
    } finally {
      setLoading(false);
    }
  }

  const groupedNodes = result?.nodes.reduce<Record<number, GraphResponse["nodes"]>>(
    (groups, node) => {
      groups[node.generationDepth] = [...(groups[node.generationDepth] ?? []), node];
      return groups;
    },
    {}
  );

  return (
    <div className="flex flex-col gap-6 text-[#FFFFFF]">
      <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
          <div>
            <p className="text-xs font-mono text-[#8AB4F8]">Graph Lab</p>
            <h3 className="font-semibold text-lg text-[#FFFFFF]">Family Structure & Kinship Network</h3>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#1A73E8]/20 text-[#8AB4F8] border border-[#8AB4F8]/30">
            GraphRAG Enabled
          </span>
        </div>

        <p className="text-xs text-[#BDC1C6]">
          Turns the archive into nodes and relationships so the platform can expand memory retrieval through lineage, marriage, and family proximity.
        </p>

        <div className="flex justify-start">
          <button
            onClick={() => void loadGraph()}
            disabled={loading}
            className="google-btn-primary text-xs px-5 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA] disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Graph"}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Nodes</span>
              <span className="text-2xl font-mono font-bold text-[#8AB4F8]">{result.nodes.length}</span>
              <p className="text-[11px] text-[#BDC1C6]">People represented</p>
            </div>
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Edges</span>
              <span className="text-2xl font-mono font-bold text-[#8AB4F8]">{result.edges.length}</span>
              <p className="text-[11px] text-[#BDC1C6]">Kinship links</p>
            </div>
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Living Nodes</span>
              <span className="text-2xl font-mono font-bold text-[#81C995]">{result.nodes.filter((node) => node.isLiving).length}</span>
              <p className="text-[11px] text-[#BDC1C6]">Active members</p>
            </div>
            <div className="p-4 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
              <span className="text-xs font-mono text-[#BDC1C6]">Generations</span>
              <span className="text-2xl font-mono font-bold text-[#8AB4F8]">{new Set(result.nodes.map((node) => node.generationDepth)).size}</span>
              <p className="text-[11px] text-[#BDC1C6]">Depth levels</p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {Object.entries(groupedNodes ?? {}).map(([depth, nodes]) => (
              <div key={depth} className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
                  <div>
                    <p className="text-xs font-mono text-[#8AB4F8]">Generation Level</p>
                    <h4 className="font-semibold text-base text-[#FFFFFF]">Depth {depth}</h4>
                  </div>
                  <span className="text-xs font-mono bg-[#202124] text-[#8AB4F8] px-2.5 py-1 rounded-full border border-[#3C4043]">
                    {nodes.length} nodes
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {nodes.map((node) => (
                    <div key={node.id} className="p-4 rounded-xl bg-[#202124] border border-[#3C4043] flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-sm text-[#FFFFFF]">{node.label}</h4>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${node.isLiving ? "bg-[#81C995]/20 text-[#81C995]" : "bg-[#3C4043] text-[#BDC1C6]"}`}>
                          {node.isLiving ? "Living" : "Memorialized"}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-[#8AB4F8]">{node.relationshipToYou || "Family member"}</p>
                      <div className="text-[11px] text-[#BDC1C6] font-mono flex items-center justify-between pt-1">
                        <span>{node.storyCount} stories</span>
                        <span>Depth {node.generationDepth}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
              <div>
                <p className="text-xs font-mono text-[#8AB4F8]">Kinship Edges</p>
                <h4 className="font-semibold text-base text-[#FFFFFF]">Traversal-Ready Links ({result.edges.length})</h4>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {result.edges.map((edge) => (
                <span key={edge.id} className="bg-[#202124] text-[#BDC1C6] px-3 py-1.5 rounded-lg border border-[#3C4043]">
                  <strong className="text-[#8AB4F8]">{edge.type}</strong>: {edge.source} → {edge.target}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
