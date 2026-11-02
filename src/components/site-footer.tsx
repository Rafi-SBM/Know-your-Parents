import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="ky-site-footer">
      <div className="ky-site-footer-inner">
        <Link href="/" className="ky-site-footer-brand">Know Your Parents</Link>
        <p>A quieter way to keep what matters.</p>
        <nav aria-label="Footer navigation">
          <Link href="/archive">Archive</Link>
          <Link href="/archive/capture">Preserve a memory</Link>
          <Link href="/settings">Settings</Link>
        </nav>
      </div>
    </footer>
  );
}
