"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ArchiveMobileNav() {
  const pathname = usePathname();

  const items = [
    { label: "Home", href: "/archive" },
    { label: "People", href: "/archive/people" },
    { label: "Capture", href: "/archive/capture", icon: "+", isPrimary: true },
    { label: "Memories", href: "/archive/memories" },
    { label: "Ask", href: "/archive/ask" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] z-50 px-4 py-2 flex items-center justify-around shadow-lg">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/archive" && pathname.startsWith(item.href));

        if (item.isPrimary) {
          return (
            <Link
              key={item.href}
              href={item.href}
              className="w-12 h-12 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-2xl font-bold shadow-md transform -translate-y-2 hover:bg-[#145DCC] transition-all"
              aria-label="Preserve a Memory"
            >
              +
            </Link>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 text-xs transition-colors ${
              isActive ? "text-[#24423A] font-semibold" : "text-[#6D726E]"
            }`}
          >
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
