"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

export function MainHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#E5E7EB] px-4 md:px-8 py-3.5 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* BRAND LOCKUP */}
        <Link href="/" className="flex items-center gap-3 group">
          <Image src="/ky-mark.svg" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg leading-tight text-[#1F2421]">
              Know Your Parents
            </span>
            <span className="text-[11px] text-[#6D726E] font-sans">
              Living Family Archive
            </span>
          </div>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#6D726E]">
          <Link href="/#how-it-works" className="hover:text-[#24423A] transition-colors">
            How it works
          </Link>
          <Link href="/#questions" className="hover:text-[#24423A] transition-colors">
            Questions
          </Link>
          <Link href="/#privacy" className="hover:text-[#24423A] transition-colors">
            Privacy
          </Link>
        </nav>

        {/* HEADER ACTIONS */}
        <div className="hidden sm:flex items-center gap-3">
          <Link href="/archive" className="ky-meta-button ky-meta-button-primary text-sm px-5 py-2.5 rounded-xl">
            Open Archive
          </Link>
        </div>

        {/* MOBILE MENU TRIGGER */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-[#1F2421] focus:outline-none"
          aria-label="Toggle Navigation Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-4 border-t border-[#E5E7EB] flex flex-col gap-4 px-2 pb-4">
          <Link
            href="/#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-[#1F2421] py-1"
          >
            How it works
          </Link>
          <Link
            href="/#questions"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-[#1F2421] py-1"
          >
            Questions
          </Link>
          <Link
            href="/#privacy"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-medium text-[#1F2421] py-1"
          >
            Privacy
          </Link>
          <div className="flex flex-col gap-2 pt-2 border-t border-[#E5E7EB]">
            <Link
              href="/archive"
              onClick={() => setMobileMenuOpen(false)}
              className="ky-btn-primary text-center py-2.5 text-sm rounded-xl"
            >
              Open Archive
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
