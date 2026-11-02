"use client";
import Link from "@/lib/navigation";
import { usePathname } from "@/lib/navigation";
import {
  BookOpen,
  Users,
  Headphones,
  Clock3,
  Search,
  MessageCircle,
  Plus,
  Settings2,
  ArrowUpRight,
  LockKeyhole,
  ChevronRight,
  Sprout,
} from "lucide-react";
const items = [
  ["/archive", "Overview", BookOpen],
  ["/archive/people", "Your people", Users],
  ["/archive/memories", "Memories", Headphones],
  ["/archive/timeline", "Family timeline", Clock3],
  ["/archive/search", "Search memories", Search],
  ["/archive/ask", "Ask your archive", MessageCircle],
] as const;
export function WorkspaceShell({
  children,
  title,
  eyebrow = "YOUR LIVING FAMILY ARCHIVE",
  description,
  action,
}: {
  children: React.ReactNode;
  title: string;
  eyebrow?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const path = usePathname();
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Sprout size={25} />
          </span>
          <span>
            Know Your
            <br />
            Parents
            <span className="brand-caption">The stories stay with us.</span>
          </span>
        </Link>
        <div className="sidebar-label">YOUR FAMILY SPACE</div>
        <nav aria-label="Archive navigation">
          {items.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              className={path === href ? "nav-item active" : "nav-item"}
            >
              <Icon size={19} />
              {label}
              {path === href && (
                <ChevronRight size={15} className="nav-chevron" />
              )}
            </Link>
          ))}
        </nav>
        <Link
          href="/archive/capture"
          className="button primary sidebar-capture"
        >
          <Plus size={17} />
          Preserve a memory
        </Link>
        <div className="sidebar-bottom">
          <div className="private-note">
            <LockKeyhole size={17} />
            <div>
              <strong>Only on this device.</strong>
              <span>No account. No uploads. No cloud.</span>
            </div>
          </div>
          <Link
            href="/settings"
            className={`nav-item ${path === "/settings" ? "active" : ""}`}
          >
            <Settings2 size={19} />
            Settings & backups
          </Link>
          <span className="studio-link">
            <span className="local-dot" />
            Local-first · Works offline
          </span>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-topbar">
          <Link href="/" className="mobile-brand">
            <Sprout size={23} />
            Know Your Parents
          </Link>
          <span className="desktop-breadcrumb">
            Your archive <ChevronRight size={13} /> <span>{title}</span>
          </span>
          <div className="topbar-actions">
            <span className="private-chip">
              <LockKeyhole size={12} />
              On your device
            </span>
            <Link href="/settings" aria-label="Settings" className="avatar">
              Y
            </Link>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="workspace-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{eyebrow}</p>
              <h1>{title}</h1>
              {description && <p className="page-description">{description}</p>}
            </div>
            {action}
          </div>
          {children}
        </main>
        <footer className="workspace-footnote">
          <Sprout size={14} />
          Little moments. A lasting legacy.
          <Link href="/settings">Export a backup anytime ↗</Link>
        </footer>
      </div>
      <nav className="mobile-bottom" aria-label="Mobile archive navigation">
        {items.slice(0, 3).map(([href, label, Icon]) => (
          <Link
            key={href}
            href={href}
            className={path === href ? "selected" : ""}
          >
            <Icon size={20} />
            {label === "Your people" ? "People" : label}
          </Link>
        ))}
        <Link className="mobile-add" href="/archive/capture">
          <Plus size={22} />
          Capture
        </Link>
        <Link href="/archive/ask">
          <MessageCircle size={20} />
          Ask
        </Link>
        <Link href="/settings">
          <Settings2 size={20} />
          Settings
        </Link>
      </nav>
    </div>
  );
}
