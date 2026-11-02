import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { readArchive } from "@/lib/archive-storage";
import { displayStoryExcerpt, displayStoryTitle } from "@/lib/archive-display";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TimelinePage() {
  const { archive } = await readArchive();

  const timelineItems = [
    ...archive.events.map((e) => ({
      id: e.id,
      date: e.date,
      title: e.description,
      subtitle: `${e.type.toUpperCase()} · ${e.place || "Unknown Location"}`,
      personId: e.personId,
      type: "event" as const,
    })),
    ...archive.stories.map((s) => ({
      id: s.id,
      date: s.capturedAt.split("T")[0],
      title: displayStoryTitle(s.title, s.narrative),
      subtitle: displayStoryExcerpt(s.narrative),
      personId: s.personId,
      type: "story" as const,
    })),
  ].sort((a, b) => (a.date || "").localeCompare(b.date || ""));

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      <ArchiveSidebar />
      <div className="flex-1 flex flex-col min-w-0"><ArchiveNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {/* GOOGLE WORKSPACE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DADCE0] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1A73E8]">Family timeline</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#202124] pt-1">
              Family Timeline
            </h1>
            <p className="text-sm text-[#5F6368] pt-1">
              Life chapters and milestones organized chronologically by age and calendar year.
            </p>
          </div>
        </div>

        {/* TIMELINE TREE */}
        <div className="relative border-l-2 border-[#DADCE0] ml-4 md:ml-8 pl-6 flex flex-col gap-8">
          {timelineItems.length === 0 ? (
            <div className="google-card bg-white p-10 text-center flex flex-col items-center gap-3">
              <h2 className="text-xl font-medium text-[#202124]">Your timeline is ready for its first chapter</h2>
              <p className="text-sm text-[#5F6368]">Add a family member or preserve a memory with a date to begin building the chronology.</p>
              <Link href="/archive/capture" className="google-btn-primary text-sm px-5">Preserve a memory</Link>
            </div>
          ) : timelineItems.map((item) => {
            const person = archive.people.find((p) => p.id === item.personId);

            let ageLabel = "";
            const safeDate = item.date || "";
            if (person?.birthDate && safeDate) {
              const birthYear = parseInt(person.birthDate.split("-")[0]);
              const eventYear = parseInt(safeDate.split("-")[0]);
              if (!isNaN(birthYear) && !isNaN(eventYear)) {
                const age = eventYear - birthYear;
                if (age >= 0) {
                  ageLabel = `Age ${age} · `;
                }
              }
            }

            const yearStr = safeDate ? safeDate.split("-")[0] : "—";

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-[31px] top-2 w-4 h-4 rounded-full bg-[#1A73E8] border-2 border-[#FFFFFF] group-hover:scale-125 transition-transform shadow-xs" />

                <div className="google-card bg-[#FFFFFF] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D93025]">
                      {ageLabel}{yearStr} · {person ? `${person.givenName} ${person.familyName}` : "Family Member"}
                    </span>
                    <span className="text-[11px] bg-[#E8F0FE] text-[#1A73E8] px-2.5 py-0.5 rounded-full font-semibold capitalize border border-[#1A73E8]/30">
                      {item.type}
                    </span>
                  </div>

                  <h3 className="font-semibold text-xl text-[#202124]">{item.title}</h3>

                  <p className="text-sm text-[#5F6368] leading-relaxed line-clamp-3 bg-[#F8F9FA] p-3.5 rounded-xl border border-[#E8EAED]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </main></div><ArchiveMobileNav />
    </div>
  );
}
