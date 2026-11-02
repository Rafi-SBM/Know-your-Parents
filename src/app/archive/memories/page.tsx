import { ArchiveNav } from "@/components/archive-nav";
import { readArchive } from "@/lib/archive-storage";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { displayStoryExcerpt, displayStoryTitle } from "@/lib/archive-display";

export default async function MemoriesPage() {
  const { archive } = await readArchive();

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans">
      <ArchiveNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {/* GOOGLE WORKSPACE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DADCE0] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1A73E8]">Your family memory bank</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#202124] pt-1">
              Stories & Recorded Memories
            </h1>
            <p className="text-sm text-[#5F6368] pt-1">
              Organized recollections, voice interviews, and family documents preserved in your private archive.
            </p>
          </div>
          <Link href="/archive/capture" className="google-btn-primary text-sm min-h-[44px]">
            + Add a memory
          </Link>
        </div>

        {/* GOOGLE RECORDER UNIFIED CAPTURE BANNER */}
        <div className="google-card bg-[#202124] text-[#FFFFFF] p-7 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md border-none">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8AB4F8]">Recorded memories</span>
            <h3 className="text-xl font-medium text-[#FFFFFF]">Have a new story, audio recording, or document scan?</h3>
            <p className="text-xs text-[#BDC1C6]">
              Choose to record a voice interview, upload audio/video files, scan an old photograph, or write manually.
            </p>
          </div>
          <Link href="/archive/capture" className="google-btn-primary text-sm whitespace-nowrap px-6 bg-[#1A73E8] hover:bg-[#1557B0]">
            Begin Capture Flow →
          </Link>
        </div>

        {/* MEMORIES LIST */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-[#202124]">
              All Preserved Stories ({archive.stories.length})
            </h2>
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-[#5F6368] font-medium">Filter by tags:</span>
              <div className="flex items-center gap-1.5">
                {archive.tags.slice(0, 5).map((tag) => (
                  <span key={tag} className="text-xs bg-[#FFFFFF] border border-[#DADCE0] text-[#1A73E8] px-3 py-1 rounded-full font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {archive.stories.length === 0 ? (
              <div className="google-card bg-white p-10 text-center flex flex-col items-center gap-3 md:col-span-2">
                <h3 className="text-xl font-medium text-[#202124]">No memories preserved yet</h3>
                <p className="text-sm text-[#5F6368]">Write a memory, record a voice, or upload a source to create the first story in this archive.</p>
                <Link href="/archive/capture" className="google-btn-primary text-sm px-5">Preserve the first memory</Link>
              </div>
            ) : archive.stories.map((story) => {
              const person = archive.people.find((p) => p.id === story.personId);
              return (
                <div key={story.id} className="google-card bg-[#FFFFFF] flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1A73E8] bg-[#E8F0FE] px-3 py-1 rounded-full border border-[#1A73E8]/30">
                      {person ? `${person.givenName} ${person.familyName}` : "Family Member"}
                    </span>
                    <span className="text-xs font-mono text-[#5F6368]">
                      {new Date(story.capturedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>

                  <h3 className="font-semibold text-xl text-[#202124]">{displayStoryTitle(story.title, story.narrative)}</h3>

                  <p className="text-sm text-[#202124] leading-relaxed bg-[#F8F9FA] p-4 rounded-xl border border-[#E8EAED] italic">
                    “{displayStoryExcerpt(story.narrative)}”
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {story.tags.map((tag) => (
                      <span key={tag} className="text-[11px] bg-[#F1F3F4] text-[#202124] px-2.5 py-0.5 rounded-full font-medium border border-[#DADCE0]">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#5F6368] pt-2 border-t border-[#E8EAED]">
                    <span>Narrator: <strong>{story.narratorName}</strong></span>
                    <span className="text-[#137333] font-semibold uppercase tracking-wider text-[10px] bg-[#E6F4EA] px-2.5 py-0.5 rounded-full border border-[#137333]/30">
                      {story.privacy}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
