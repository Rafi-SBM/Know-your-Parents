import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Know Your Parents | A Private Home for Family Stories",
  description:
    "Ask meaningful questions, preserve answers in their own voice, and build a private family memory archive that remains searchable, portable, and yours.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#111827] font-sans antialiased">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
