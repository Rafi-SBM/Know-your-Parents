import { useEffect, useState, type FormEvent } from "react";
import Link, { useLocation, useRouter } from "@/lib/navigation";
import {
  BookOpen,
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
    <svg
      className="archive-mark"
      width="36"
      height="36"
      viewBox="0 0 36 36"
      aria-hidden="true"
    >
      <path d="M5 9a4 4 0 0 1 4-4h9v13H5Z" fill="#4285f4" />
      <path d="M18 5h9a4 4 0 0 1 4 4v9H18Z" fill="#ea4335" />
      <path d="M18 18h13v9a4 4 0 0 1-4 4h-9Z" fill="#fbbc04" />
      <path d="M5 18h13v13H9a4 4 0 0 1-4-4Z" fill="#34a853" />
      <path d="M11 11h14v14H11Z" fill="white" />
      <path d="m14 20 3-4 2 2 2-3 2 6H13Z" fill="#d2e3fc" />
    </svg>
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
    <div className="workspace">
      <header className="app-header">
        <button
          className="icon-button menu-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="archive-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <Link
          href="/archive"
          className="brand"
          aria-label="Know Your Parents home"
        >
          <ArchiveMark />
          <span>Know Your Parents</span>
        </Link>
        <form className="global-search" role="search" onSubmit={search}>
          <button
            type="submit"
            className="icon-button"
            aria-label="Search archive"
          >
            <Search size={23} />
          </button>
          <input
            aria-label="Search memories, people, and places"
            placeholder="Search memories, people, and places"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={20} />
            </button>
          )}
        </form>
        <Link href="/settings" className="device-status">
          <HardDrive size={20} />
          <span>Saved on this device</span>
        </Link>
        <Link
          href="/settings"
          className="icon-button header-settings"
          aria-label="Archive settings"
        >
          <Settings size={23} />
        </Link>
      </header>
      {open && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`workspace-sidebar ${open ? "is-open" : ""}`}
        id="archive-navigation"
      >
        <Link href="/archive/capture" className="create-button">
          <Plus size={26} />
          <span>Add memory</span>
        </Link>
        <nav aria-label="Archive navigation">
          {items.map(([href, label, Icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={`nav-item ${path === href ? "active" : ""}`}
            >
              <Icon size={22} />
              <span>{label}</span>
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
          <span>Settings & backups</span>
        </Link>
        <div className="sidebar-bottom">
          <HardDrive size={21} />
          <strong>On this device</strong>
          <p>
            Your archive stays in this browser. Download a backup to keep
            another copy.
          </p>
          <Link href="/settings">
            Manage storage <ArrowRight size={15} />
          </Link>
          <span className="product-note">
            Independent, open-source software.
          </span>
        </div>
      </aside>
      <div className="workspace-main">
        <main id="main-content" tabIndex={-1} className="workspace-content">
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              {description && <p className="page-description">{description}</p>}
            </div>
            {action}
          </div>
          {children}
        </main>
        <footer className="workspace-footnote">
          <HardDrive size={15} />
          <span>Your family archive. Only on your device.</span>
          <Link href="/settings">Download a backup</Link>
        </footer>
      </div>
      <nav className="mobile-bottom" aria-label="Mobile archive navigation">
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
              {label === "Ask your archive" ? "Ask" : label}
            </Link>
          ))}
        <Link
          href="/archive/capture"
          className={path === "/archive/capture" ? "selected" : ""}
        >
          <span>
            <Plus size={24} />
          </span>
          Add
        </Link>
      </nav>
    </div>
  );
}
