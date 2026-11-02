import { ArchiveNav } from "@/components/archive-nav";
import { ArchiveSidebar } from "@/components/archive-sidebar";
import { ArchiveMobileNav } from "@/components/archive-mobile-nav";
import { listBackups, readArchive } from "@/lib/archive-storage";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { integrity, integrityCheckPassed } = await readArchive();
  const backups = await listBackups();

  return (
    <div className="min-h-screen bg-white flex font-sans pb-20 md:pb-0">
      <ArchiveSidebar />
      <div className="flex-1 flex flex-col min-w-0"><ArchiveNav />

      <main className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {/* GOOGLE ACCOUNT STYLE HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DADCE0] pb-6">
          <div>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#1A73E8]">Archive settings</span>
            <h1 className="text-3xl md:text-4xl font-medium text-[#202124] pt-1">
              Settings, Backups & Privacy
            </h1>
            <p className="text-sm text-[#5F6368] pt-1">
              Manage local archive snapshots, JSON/CSV exports, SHA-256 integrity checks, and local AI providers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* INTEGRITY & EXPORT */}
          <div className="flex flex-col gap-6">
            <div className="google-card bg-[#FFFFFF] flex flex-col gap-4">
              <h2 className="font-semibold text-xl text-[#202124]">Archive Integrity & Export</h2>

              <div className="flex items-center justify-between text-xs bg-[#F8F9FA] p-3.5 rounded-xl border border-[#DADCE0]">
                <span className="font-medium text-[#202124]">SHA-256 Hash Verification:</span>
                <span className={`font-mono font-bold px-3 py-1 rounded-full ${integrityCheckPassed ? "bg-[#E6F4EA] text-[#137333] border border-[#137333]/30" : "bg-[#FCE8E6] text-[#D93025]"}`}>
                  {integrityCheckPassed ? "PASSED ✓" : "FAILED ✗"}
                </span>
              </div>

              <div className="text-xs text-[#5F6368] font-mono break-all bg-[#F1F3F4] p-3 rounded-xl border border-[#DADCE0]">
                Hash: {integrity?.archiveHash || "Computed in-memory"}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a href="/api/archive/export?format=json" download="family-archive.json" className="google-btn-primary text-xs flex-1 text-center py-2.5">
                  Export JSON Archive
                </a>
                <a href="/api/archive/export?format=csv" download="family-archive.csv" className="google-btn-secondary text-xs flex-1 text-center py-2.5">
                  Export CSV Spreadsheet
                </a>
              </div>
            </div>

            {/* PRIVACY PRINCIPLES */}
            <div className="google-card bg-[#FFFFFF] flex flex-col gap-3">
              <h2 className="font-semibold text-xl text-[#202124]">Privacy & Data Portability</h2>
              <p className="text-xs text-[#5F6368] leading-relaxed">
                Your family archive is stored locally or in your browser memory (IndexedDB). We never sell family data or use private recordings to train public AI models.
              </p>
              <div className="text-xs text-[#137333] font-semibold pt-1">
                ✓ Open JSON Standard · Portable Anytime
              </div>
            </div>
          </div>

          {/* BACKUPS & MODEL CONFIG */}
          <div className="flex flex-col gap-6">
            <div className="google-card bg-[#FFFFFF] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-xl text-[#202124]">Backup Snapshots ({backups.length})</h2>
                <span className="text-xs font-mono text-[#1A73E8]">Auto-pruned at 100</span>
              </div>

              {backups.length === 0 ? (
                <p className="text-xs text-[#5F6368] bg-[#F8F9FA] p-4 rounded-xl border border-[#DADCE0]">
                  No disk snapshots found (Running in IndexedDB/serverless mode). Export JSON above to save your backup locally.
                </p>
              ) : (
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {backups.map((b) => (
                    <div key={b.fileName} className="text-xs font-mono flex items-center justify-between bg-[#F8F9FA] p-2.5 rounded-xl border border-[#DADCE0]">
                      <span>{b.fileName}</span>
                      <span className="text-[#5F6368]">{(b.sizeBytes / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="google-card bg-[#EAF2FF] flex flex-col gap-3 border-[#D7E6FF]">
              <h2 className="font-semibold text-xl text-[#202124]">Private by design</h2>
              <p className="text-xs text-[#5F6368] leading-relaxed">
                Your archive stays portable and under your control. Export a copy whenever you need it, and keep sharing decisions with your family.
              </p>
              <div className="text-xs font-semibold text-[#137333]">✓ Local-first storage · ✓ Exportable anytime</div>
            </div>
          </div>
        </div>
      </main></div><ArchiveMobileNav />
    </div>
  );
}
