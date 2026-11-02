import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { readArchive } from "@/lib/archive-storage";
import { AdvisorLab } from "@/components/advisor-lab";

export const dynamic = "force-dynamic";

export default async function AskPage() {
  const { archive } = await readArchive();

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      <ArchiveSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <ArchiveNav />

        <main className="p-4 md:p-8 max-w-5xl w-full flex flex-col gap-8">
          <div className="flex flex-col gap-2 border-b border-[#E5E7EB] pb-6">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#24423A]">Grounded Archive Q&A</span>
            <h1 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F2421]">
              Ask Your Archive
            </h1>
            <p className="text-sm text-[#6D726E]">
              Ask natural language questions about family stories. Answers cite verified evidence and refuse unsupported claims.
            </p>
          </div>

          <div className="ky-card bg-white p-6">
            <AdvisorLab people={archive.people} />
          </div>
        </main>
      </div>

      <ArchiveMobileNav />
    </div>
  );
}
