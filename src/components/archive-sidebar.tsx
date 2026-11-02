"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export function ArchiveSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Archive Home", href: "/archive" },
    { label: "People & Kinship", href: "/archive/people" },
    { label: "Memories & Audio", href: "/archive/memories" },
    { label: "Chronological Timeline", href: "/archive/timeline" },
    { label: "Search Archive", href: "/archive/search" },
    { label: "Ask Archive (Grounded)", href: "/archive/ask" },
  ];

  return (
    <aside className="w-[248px] hidden md:flex flex-col justify-between border-r border-[#E5E7EB] bg-white min-h-screen p-5 shrink-0 sticky top-0 h-screen">
      <div className="flex flex-col gap-6">
        {/* BRAND LOCKUP */}
        <Link href="/archive" className="flex items-center gap-3 group px-2 py-1">
          <Image src="/ky-mark.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" />
          <div className="flex flex-col">
            <span className="font-serif font-bold text-base text-[#1F2421] leading-tight">Know Your Parents</span>
            <span className="text-[11px] text-[#6D726E] font-sans">Living Family Archive</span>
          </div>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav className="flex flex-col gap-1.5 pt-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/archive" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#EAF2FF] text-[#145DCC] font-semibold shadow-xs"
                    : "text-[#6B7280] hover:bg-[#F7F9FC] hover:text-[#111827]"
                }`}
              >
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* PRIMARY CAPTURE ACTION */}
        <div className="pt-2">
          <Link
            href="/archive/capture"
          className="w-full ky-meta-button ky-meta-button-primary text-sm flex items-center justify-center gap-2 py-3 rounded-xl shadow-xs"
          >
            <span>+</span> Preserve a Memory
          </Link>
        </div>
      </div>

      {/* FOOTER & LOCAL STATUS */}
      <div className="flex flex-col gap-3 pt-6 border-t border-[#E5E7EB]">
        <div className="flex items-center gap-2 text-xs font-medium text-[#145DCC] bg-[#EAF2FF] p-2.5 rounded-xl border border-[#D8E7FF]">
          <span className="w-2 h-2 rounded-full bg-[#1877F2] animate-pulse" />
          <span>Private archive</span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#6D726E] px-1">
          <Link href="/settings" className="hover:text-[#1F2421] transition-colors flex items-center gap-1">
            <span>Settings</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
