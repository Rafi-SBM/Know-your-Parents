import { tr } from "@/lib/i18n";
import { useEffect, useState, type FormEvent } from "react";
import Link, { useLocation, useRouter } from "@/lib/navigation";
import archiveMarkUrl from "@/assets/family-mark.svg";
import { BackupReminder, LastBackupDate } from "./backup-panel";
import { ParentModeToggle } from "./accessibility-controls";
import { usePreference } from "@/lib/device-preferences";
import { LanguageSelector } from "./language-selector";
import {
  BookOpen,
  Bookmark,
  BookCopy,
  Network,
  Mic,
  AudioLines,
  Users,
  Images,
  Camera,
  History,
  Search,
  MessageCircle,
  Plus,
  Settings,
  HardDrive,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

const items = [
  ["/archive", "Overview", BookOpen],
  ["/archive/memories", "Memories", Images],
  ["/archive/favourites", "Favourites", Bookmark],
  ["/archive/photos", "Photo stories", Camera],
  ["/archive/people", "People", Users],
  ["/archive/tree", "Family tree", Network],
  ["/archive/timeline", "Timeline", History],
  ["/archive/ask", "Ask your archive", MessageCircle],
  ["/archive/interview", "Guided interview", Mic],
  ["/archive/transcribe", "Transcribe audio", AudioLines],
  ["/archive/book", "Family book", BookCopy],
] as const;

export function ArchiveMark() {
  return (
    <img
      className="archive-mark"
      width="36"
      height="36"
      src={archiveMarkUrl}
      alt=""
    />
  );
}

export function WorkspaceShell({
  children,
  title,
  description,
  action,
}: {
  children: React.ReactNode;
  title: string;
  eyebrow?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  const location = useLocation();
  const [parentMode] = usePreference("parent-mode", false);
  const path = location.pathname === "/" ? "/archive" : location.pathname;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(location.searchParams.get("q") || "");
  useEffect(() => {
    setOpen(false);
    setQuery(location.searchParams.get("q") || "");
  }, [location.pathname, location.search]);
  function search(event: FormEvent) {
    event.preventDefault();
    router.push(`/archive/search?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <div
      className={`workspace ${parentMode ? "parent-mode" : ""} ${path === "/archive/interview" ? "interview-mode" : ""}`}
    >
      <header className="app-header">
        <button
          className="icon-button menu-toggle"
          aria-label={open ? tr("Close navigation") : tr("Open navigation")}
          aria-expanded={open}
          aria-controls="archive-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <Link
          href="/archive"
          className="brand"
          aria-label={"Know Your Parents: " + tr("Overview")}
        >
          <ArchiveMark />
          <span>{tr("Know Your Parents")}</span>
        </Link>
        <form className="global-search" role="search" onSubmit={search}>
          <button
            type="submit"
            className="icon-button"
            aria-label={tr("Search archive")}
          >
            <Search size={23} />
          </button>
          <input
            aria-label={tr("Search memories, people, and places")}
            placeholder={tr("Search memories, people, and places")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="icon-button"
              aria-label={tr("Clear search")}
              onClick={() => setQuery("")}
            >
              <X size={20} />
            </button>
          )}
        </form>
        <Link href="/settings" className="device-status">
          <HardDrive size={20} />
          <span>{tr("Saved on this device")}</span>
        </Link>
        <ParentModeToggle />
        <LanguageSelector />
        <Link
          href="/settings"
          className="icon-button header-settings"
          aria-label={tr("Archive settings")}
        >
          <Settings size={23} />
        </Link>
      </header>
      {open && (
        <button
          className="nav-scrim"
          aria-label={tr("Close navigation")}
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`workspace-sidebar ${open ? "is-open" : ""}`}
        id="archive-navigation"
      >
        <Link href="/archive/capture" className="create-button">
          <Plus size={26} />
          <span>{tr("Add memory")}</span>
        </Link>
        <nav aria-label={tr("Archive navigation")}>
          {items
            .filter(
              ([href]) =>
                !parentMode ||
                [
                  "/archive",
                  "/archive/memories",
                  "/archive/people",
                  "/archive/interview",
                ].includes(href),
            )
            .map(([href, label, Icon]) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className={`nav-item ${path === href ? "active" : ""}`}
              >
                <Icon size={22} />
                <span>{tr(label)}</span>
              </Link>
            ))}
        </nav>
        <div className="sidebar-divider" />
        <Link
          href="/settings"
          aria-current={path === "/settings" ? "page" : undefined}
          className={`nav-item ${path === "/settings" ? "active" : ""}`}
        >
          <Settings size={22} />
          <span>{tr("Settings & backups")}</span>
        </Link>
        <div className="sidebar-bottom">
          <HardDrive size={21} />
          <strong>{tr("On this device")}</strong>
          <p>
            {tr(
              "Your archive stays in this browser. Download a backup to keep another copy.",
            )}
          </p>
          <Link href="/settings">
            {tr("Manage storage")} <ArrowRight size={15} />
          </Link>
          <LastBackupDate />
          <span className="product-note">
            {tr("Independent, open-source software.")}
          </span>
        </div>
      </aside>
      <div className="workspace-main">
        <main id="main-content" tabIndex={-1} className="workspace-content">
          {path !== "/settings" && <BackupReminder />}
          <div className="page-heading">
            <div>
              <h1>{tr(title)}</h1>
              {description && (
                <p className="page-description">{tr(description)}</p>
              )}
            </div>
            {action}
          </div>
          {children}
        </main>
        <footer className="workspace-footnote">
          <HardDrive size={15} />
          <span>{tr("Your family archive. Only on your device.")}</span>
          <Link href="/settings">{tr("Download a backup")}</Link>
        </footer>
      </div>
      <nav
        className="mobile-bottom"
        aria-label={tr("Mobile archive navigation")}
      >
        {items
          .filter(([href]) =>
            [
              "/archive",
              "/archive/memories",
              "/archive/people",
              "/archive/ask",
            ].includes(href),
          )
          .map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={path === href ? "selected" : ""}
            >
              <span>
                <Icon size={23} />
              </span>
              {label === "Ask your archive" ? tr("Ask") : tr(label)}
            </Link>
          ))}
        <Link
          href="/archive/capture"
          className={path === "/archive/capture" ? "selected" : ""}
        >
          <span>
            <Plus size={24} />
          </span>
          {tr("Add")}
        </Link>
      </nav>
    </div>
  );
}
