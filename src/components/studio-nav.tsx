"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StudioNav() {
  const pathname = usePathname();

  const links = [
    { href: "/studio", label: "Console Home" },
    { href: "/studio/ingestion", label: "Ingestion & OCR" },
    { href: "/studio/graph", label: "Kinship Graph" },
    { href: "/studio/retrieval", label: "Hybrid Search" },
    { href: "/studio/advisor", label: "Agent Assistant" },
    { href: "/studio/evals", label: "Refusal Evals" },
  ];

  return (
    <div className="bg-[#202124] text-[#FFFFFF] border-b border-[#3C4043] px-4 md:px-8 py-2.5 sticky top-[65px] z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-4">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-[11px] font-mono text-[#8AB4F8] font-bold px-2.5 py-0.5 rounded-full bg-[#1A73E8]/20 mr-2 border border-[#8AB4F8]/30">
            GOOGLE AI STUDIO CONSOLE
          </span>
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-[#1A73E8] text-[#FFFFFF] font-bold shadow-xs"
                    : "text-[#BDC1C6] hover:text-[#FFFFFF] hover:bg-[#3C4043]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <Link
            href="/architecture"
            className="px-3.5 py-1.5 rounded-full bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA] transition-colors whitespace-nowrap"
          >
            Architecture Case Study →
          </Link>
        </div>
      </div>
    </div>
  );
}
