import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { readArchive } from "@/lib/archive-storage";
import Link from "next/link";
import { displayStoryExcerpt, displayStoryTitle } from "@/lib/archive-display";

export const dynamic = "force-dynamic";

export default async function ArchiveHomePage() {
  const { archive, integrityCheckPassed } = await readArchive();

  const totalStories = archive.stories.length;
  const totalPeople = archive.people.length;

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      {/* PERSISTENT DESKTOP SIDEBAR */}
      <ArchiveSidebar />

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        <ArchiveNav />

        <main className="p-4 md:p-8 max-w-6xl w-full flex flex-col gap-8">
          {/* WELCOME BANNER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1877F2]">Private Family Archive Workspace</span>
              <h1 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F2421] pt-1">
                Whose story would you like to explore today?
              </h1>
              <p className="text-sm text-[#6D726E] pt-1">
                Your family archive is stored locally on this device.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/archive/capture" className="ky-btn-terracotta text-sm px-5 py-2.5 rounded-xl">
                + Add Memory
              </Link>
              <Link href="/archive/people" className="ky-btn-secondary text-sm px-4 py-2.5 rounded-xl">
                + Add Person
              </Link>
            </div>
          </div>

          {/* METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="ky-card bg-white p-6 flex flex-col gap-2">
              <span className="text-xs font-mono text-[#6D726E]">Family Members</span>
              <span className="text-3xl font-serif font-bold text-[#24423A]">{totalPeople}</span>
              <p className="text-xs text-[#6D726E]">Profiles with memories attached.</p>
            </div>
            <div className="ky-card bg-white p-6 flex flex-col gap-2">
              <span className="text-xs font-mono text-[#6D726E]">Preserved Stories</span>
              <span className="text-3xl font-serif font-bold text-[#1877F2]">{totalStories}</span>
              <p className="text-xs text-[#6D726E]">Audio interviews, scans & narratives.</p>
            </div>
            <div className="ky-card bg-white p-6 flex flex-col gap-2">
              <span className="text-xs font-mono text-[#6D726E]">Storage Integrity</span>
              <span className={`text-xl font-mono font-bold ${integrityCheckPassed ? "text-[#2E7D5B]" : "text-[#9B3E35]"}`}>
                {integrityCheckPassed ? "PASSED ✓" : "REVIEW ✗"}
              </span>
              <p className="text-xs text-[#6D726E]">SHA-256 local verification status.</p>
            </div>
          </div>

          {/* RECENT STORIES GRID */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-2xl font-serif font-semibold text-[#1F2421]">Recent Family Stories</h2>
              <Link href="/archive/memories" className="text-xs font-medium text-[#24423A] hover:underline">
                View all stories ({totalStories}) →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {archive.stories.slice(0, 4).map((story) => {
                const narrator = archive.people.find((p) => p.id === story.personId);
                const narratorName = narrator ? (narrator.preferredName || `${narrator.givenName} ${narrator.familyName}`) : story.narratorName;

                return (
                  <article key={story.id} className="ky-card bg-white p-6 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-[#1877F2]">{narratorName}</span>
                        <span className="text-[10px] font-mono bg-[#F7F9FC] text-[#6B7280] px-2 py-0.5 rounded-full border border-[#E5E7EB]">
                          {story.privacy}
                        </span>
                      </div>
                      <h3 className="font-serif font-semibold text-lg text-[#1F2421] leading-snug">
                        {displayStoryTitle(story.title, story.narrative)}
                      </h3>
                      <p className="text-xs text-[#6D726E] line-clamp-3 leading-relaxed">
                        &quot;{displayStoryExcerpt(story.narrative)}&quot;
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] text-xs font-mono text-[#6B7280]">
                      <span>{story.capturedAt ? new Date(story.capturedAt).toLocaleDateString("en-IN") : "Recorded"}</span>
                      <Link href={`/archive/memories#${story.id}`} className="text-[#24423A] font-semibold hover:underline">
                        Read Story →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* SPOTLIGHT SECTION */}
          <div className="ky-card bg-[#EAF2FF] p-7 border border-[#D7E6FF] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-mono text-[#1877F2]">Question Spotlight</span>
              <h3 className="font-serif font-semibold text-xl text-[#1F2421]">
                &quot;What family tradition should never disappear?&quot;
              </h3>
              <p className="text-xs text-[#6D726E]">
                Record your parents or grandparents answering this prompt today.
              </p>
            </div>
            <Link href="/archive/capture" className="ky-btn-terracotta text-xs px-6 py-3 rounded-xl shrink-0">
              Record Answer Now
            </Link>
          </div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <ArchiveMobileNav />
    </div>
  );
}
