"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function ArchiveNav() {
  const pathname = usePathname();

  const pageTitles: Record<string, string> = {
    "/archive": "Archive Workspace",
    "/archive/people": "People & Kinship",
    "/archive/memories": "Memories & Audio",
    "/archive/timeline": "Chronological Timeline",
    "/archive/search": "Memory Search",
    "/archive/ask": "Ask Archive (Grounded)",
    "/archive/capture": "Preserve a Memory",
    "/settings": "Archive Settings",
  };

  const currentTitle = pageTitles[pathname] || "Archive Workspace";

  return (
    <header className="bg-white border-b border-[#E5E7EB] px-4 md:px-8 py-3.5 sticky top-0 z-30 flex items-center justify-between shadow-[0_1px_8px_rgba(15,23,42,.04)]">
      <div className="flex items-center gap-3">
        {/* MOBILE LOGO BADGE */}
        <Link href="/archive" className="md:hidden flex items-center gap-2">
          <Image src="/ky-mark.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
        </Link>
        <h1 className="font-sans font-bold text-lg tracking-[-0.02em] text-[#111827]">{currentTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/archive/search"
          className="p-2 rounded-xl text-[#6B7280] hover:bg-[#F7F9FC] transition-colors"
          title="Search Archive"
        >
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>
        </Link>
        <Link
          href="/archive/capture"
          className="ky-meta-button ky-meta-button-primary text-xs px-4 py-2 rounded-xl hidden sm:inline-flex"
        >
          + Preserve Memory
        </Link>
      </div>
    </header>
  );
}
