import { StudioNav } from "@/components/studio-nav";
import { readArchive } from "@/lib/archive-storage";

export default async function StudioGraphPage() {
  const { archive } = await readArchive();

  return (
    <div className="min-h-screen bg-[#202124] text-[#FFFFFF] flex flex-col font-sans">
      <StudioNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3C4043] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Google Knowledge Graph Traversal</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#FFFFFF] pt-1">
              Family Graph & Kinship Topology
            </h1>
            <p className="text-sm text-[#BDC1C6] pt-1">
              Inspect nodes (people, places, memories, sources) and edges (spouse, parent-child, narrator) used in graph-aware retrieval.
            </p>
          </div>
        </div>

        {/* GRAPH STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
            <span className="text-xs font-mono text-[#BDC1C6]">People Nodes</span>
            <span className="text-3xl font-mono font-bold text-[#8AB4F8]">{archive.people.length}</span>
            <p className="text-xs text-[#81C995] font-mono">Family entity vertices</p>
          </div>

          <div className="p-5 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
            <span className="text-xs font-mono text-[#BDC1C6]">Story Vertices</span>
            <span className="text-3xl font-mono font-bold text-[#8AB4F8]">{archive.stories.length}</span>
            <p className="text-xs text-[#81C995] font-mono">Narrative evidence nodes</p>
          </div>

          <div className="p-5 rounded-xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-1">
            <span className="text-xs font-mono text-[#BDC1C6]">Kinship Edges</span>
            <span className="text-3xl font-mono font-bold text-[#8AB4F8]">
              {archive.people.reduce((acc, p) => acc + p.spouseIds.length + p.childIds.length + p.parentIds.length, 0)}
            </span>
            <p className="text-xs text-[#81C995] font-mono">Direct kinematic connections</p>
          </div>
        </div>

        {/* GRAPH NETWORK CANVAS */}
        <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-[#3C4043] pb-4">
            <h2 className="font-mono font-bold text-lg text-[#FFFFFF]">Graph Network Topology (2-Hop Expansion)</h2>
            <span className="text-xs font-mono text-[#8AB4F8]">GraphRAG Schema v1.0</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 py-2">
            {archive.people.map((person) => {
              const spouse = archive.people.find((p) => person.spouseIds.includes(p.id));
              const stories = archive.stories.filter((s) => s.personId === person.id);

              return (
                <div key={person.id} className="bg-[#202124] border border-[#3C4043] p-4 rounded-xl flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8AB4F8]"></span>
                    <h3 className="font-semibold text-sm text-[#FFFFFF]">{person.givenName} {person.familyName}</h3>
                  </div>
                  <div className="text-xs text-[#BDC1C6] font-mono flex flex-col gap-1">
                    <span>Role: {person.relationshipToYou}</span>
                    <span>Spouse: {spouse ? `${spouse.givenName}` : "None"}</span>
                    <span>Stories: {stories.length} connected</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACCESSIBLE KINSHIP TABLE */}
        <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
          <h2 className="font-mono font-bold text-lg text-[#FFFFFF]">Accessible Relational Table</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-[#FFFFFF]">
              <thead className="bg-[#202124] text-xs uppercase font-mono text-[#8AB4F8]">
                <tr>
                  <th className="p-3 border-b border-[#3C4043]">Person</th>
                  <th className="p-3 border-b border-[#3C4043]">Relationship</th>
                  <th className="p-3 border-b border-[#3C4043]">Parents</th>
                  <th className="p-3 border-b border-[#3C4043]">Spouse</th>
                  <th className="p-3 border-b border-[#3C4043]">Children</th>
                  <th className="p-3 border-b border-[#3C4043]">Stories</th>
                </tr>
              </thead>
              <tbody>
                {archive.people.map((p) => {
                  const parents = archive.people.filter((parent) => p.parentIds.includes(parent.id));
                  const spouse = archive.people.filter((sp) => p.spouseIds.includes(sp.id));
                  const children = archive.people.filter((c) => p.childIds.includes(c.id));
                  const stories = archive.stories.filter((s) => s.personId === p.id);

                  return (
                    <tr key={p.id} className="border-b border-[#3C4043] hover:bg-[#202124]/50">
                      <td className="p-3 font-semibold">{p.givenName} {p.familyName}</td>
                      <td className="p-3 text-xs text-[#8AB4F8] font-mono">{p.relationshipToYou}</td>
                      <td className="p-3 text-xs text-[#BDC1C6]">{parents.map((par) => par.givenName).join(", ") || "—"}</td>
                      <td className="p-3 text-xs text-[#BDC1C6]">{spouse.map((s) => s.givenName).join(", ") || "—"}</td>
                      <td className="p-3 text-xs text-[#BDC1C6]">{children.map((c) => c.givenName).join(", ") || "—"}</td>
                      <td className="p-3 text-xs font-mono text-[#81C995]">{stories.length} stories</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
