import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { readArchive } from "@/lib/archive-storage";
import Link from "next/link";
import { AddPersonForm } from "@/components/add-person-form";

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const { archive } = await readArchive();

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      <ArchiveSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <ArchiveNav />

        <main className="p-4 md:p-8 max-w-6xl w-full flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#24423A]">Kinship & Profiles</span>
              <h1 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F2421] pt-1">
                Family Members ({archive.people.length})
              </h1>
              <p className="text-sm text-[#6D726E] pt-1">
                Profiles connect stories, birthplaces, and generations.
              </p>
            </div>
            <Link href="/archive/capture" className="ky-btn-primary text-sm px-5 py-2.5 rounded-xl">
              + Add Family Member
            </Link>
          </div>

          <AddPersonForm archive={archive} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {archive.people.map((person) => {
              const displayName = person.preferredName || `${person.givenName} ${person.familyName}`;
              const initials = displayName.split(" ").map((n) => n[0]).join("").slice(0, 2);

              return (
                <div key={person.id} className="ky-card bg-white p-6 flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-full bg-[#DCE9E3] text-[#24423A] flex items-center justify-center font-serif font-bold text-lg">
                        {initials}
                      </div>
                      <span className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full ${person.isLiving ? "bg-[#E6F4EA] text-[#137333]" : "bg-[#F7F9FC] text-[#6B7280]"}`}>
                        {person.isLiving ? "Living" : "Memorialized"}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-serif font-semibold text-xl text-[#1F2421]">{displayName}</h3>
                      <p className="text-xs font-mono text-[#1877F2]">{person.relationshipToYou || "Family Member"}</p>
                    </div>

                    {person.biography ? (
                      <p className="text-xs text-[#6D726E] leading-relaxed line-clamp-3 bg-[#F7F9FC] p-3 rounded-xl border border-[#E5E7EB]">
                        {person.biography}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB] text-xs font-mono text-[#6B7280]">
                    <span>Birthplace: {person.birthPlace || "Unknown"}</span>
                    <Link href={`/archive/ask?personId=${person.id}`} className="text-[#24423A] font-semibold hover:underline">
                      Ask Questions →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      <ArchiveMobileNav />
    </div>
  );
}
