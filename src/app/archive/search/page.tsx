import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { readArchive } from "@/lib/archive-storage";
import { displayStoryExcerpt, displayStoryTitle } from "@/lib/archive-display";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  const { archive } = await readArchive();

  const matchingStories = query
    ? archive.stories.filter(
        (s) =>
          s.title.toLowerCase().includes(query.toLowerCase()) ||
          s.narrative.toLowerCase().includes(query.toLowerCase()) ||
          s.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      )
    : archive.stories;

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      <ArchiveSidebar />
      <div className="flex-1 flex flex-col min-w-0"><ArchiveNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {/* GOOGLE WORKSPACE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DADCE0] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1A73E8]">Family memory search</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#202124] pt-1">
              Natural Language Search
            </h1>
            <p className="text-sm text-[#5F6368] pt-1">
              Search across family stories, places, events, and relationships with grounded source citations.
            </p>
          </div>
        </div>

        {/* SEARCH INPUT */}
        <form method="GET" action="/archive/search" className="flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Ask a question (e.g., What values did my mother repeat?)..."
              className="google-input pl-11 pr-4 text-base flex-1"
            />
            <svg className="w-5 h-5 text-[#5F6368] absolute left-4 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button type="submit" className="google-btn-primary text-sm px-7">
            Search
          </button>
        </form>

        {/* RESULTS SECTION */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-[#202124]">
              {query ? `Results for “${query}” (${matchingStories.length})` : `All Indexed Memories (${matchingStories.length})`}
            </h2>
          </div>

          {matchingStories.length === 0 ? (
            <div className="google-card bg-[#FFFFFF] p-10 text-center flex flex-col items-center gap-3">
              <span className="text-3xl text-[#1A73E8]" aria-hidden="true">⌕</span>
              <h3 className="text-xl font-medium text-[#202124]">No matching memories found</h3>
              <p className="text-sm text-[#5F6368]">
                Try searching for keywords like “mother”, “education”, “migration”, or “patience”.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {matchingStories.map((story) => {
                const person = archive.people.find((p) => p.id === story.personId);
                return (
                  <div key={story.id} className="google-card bg-[#FFFFFF] flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1A73E8] bg-[#E8F0FE] px-3 py-1 rounded-full border border-[#1A73E8]/30">
                        {person ? `${person.givenName} ${person.familyName} (${person.relationshipToYou})` : "Family Member"}
                      </span>
                      <span className="text-xs font-mono text-[#5F6368]">Citation ID: {story.id}</span>
                    </div>

                    <h3 className="font-semibold text-xl text-[#202124]">{displayStoryTitle(story.title, story.narrative)}</h3>

                    <p className="text-sm text-[#202124] leading-relaxed bg-[#F8F9FA] p-3.5 rounded-xl border border-[#E8EAED] italic">
                      “{displayStoryExcerpt(story.narrative)}”
                    </p>

                    <div className="flex items-center justify-between pt-1 text-xs text-[#5F6368]">
                      <span className="flex items-center gap-1.5 text-[#137333] font-semibold">
                        <svg className="w-4 h-4 text-[#137333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        Grounded in Family Archive Evidence
                      </span>
                      <span>Tags: {story.tags.join(", ")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main></div><ArchiveMobileNav />
    </div>
  );
}
