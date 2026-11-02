import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Sprout,
  ArrowRight,
  Heart,
  Mic,
  Search,
  Download,
  ShieldCheck,
  Quote,
  LockKeyhole,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { FamilyWorkspace } from "./components/family-workspace";
import { readArchive, listBackups, prepareMediaUrls } from "./lib/local-store";
import Link, { useLocation } from "./lib/navigation";
import "./app/globals.css";

function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Sprout size={25} />
          </span>
          <span>
            Know Your Parents
            <span className="brand-caption">The stories stay with us.</span>
          </span>
        </Link>
        <nav>
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("how-it-works")?.scrollIntoView();
            }}
          >
            How it works
          </a>
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("privacy")?.scrollIntoView();
            }}
          >
            Your privacy
          </a>
        </nav>
        <Link href="/archive" className="button primary">
          Open your archive <ArrowUpRight size={15} />
        </Link>
      </header>
      <main id="main-content">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <p className="eyebrow">
              <span className="local-dot" />
              NO ACCOUNTS. NO CLOUD. JUST FAMILY.
            </p>
            <h1>
              One day, you’ll wish
              <br />
              you’d asked.
              <br />
              <em>Start today.</em>
            </h1>
            <p>
              Their childhood. Their first love. The recipe they never wrote
              down. Keep the stories that make your family, your family.
            </p>
            <Link href="/archive" className="button primary">
              Begin your family archive <ArrowRight size={17} />
            </Link>
            <span className="hero-footnote">
              <LockKeyhole size={12} />
              Private by default. Saved only on your device.
            </span>
          </div>
          <div
            className="landing-keepsakes"
            aria-label="A keepsake card with a question to ask your family"
          >
            <div className="keepsake-background">
              <Sprout size={85} />
              <span>OUR LITTLE FAMILY ARCHIVE</span>
              <strong>
                The everyday
                <br />
                is everything.
              </strong>
            </div>
            <div className="landing-note">
              <span className="paper-label">A QUESTION TO KEEP CLOSE</span>
              <Quote size={36} />
              <p>
                “What was your
                <br />
                mother like
                <br />
                at my age?”
              </p>
              <span className="paper-signature">
                There’s a story in every answer.
              </span>
            </div>
            <span className="landing-stamp">
              <Heart size={16} /> MADE OF MEMORIES
            </span>
            <span className="landing-spark">✳</span>
          </div>
        </section>
        <div className="local-promise">
          <span>
            <ShieldCheck size={17} />
            Everything stays on this device
          </span>
          <span>
            <Check size={17} />
            Works offline, after your first visit
          </span>
          <span>
            <Download size={17} />
            Export it. Keep it. It’s yours.
          </span>
        </div>
        <section className="landing-section" id="how-it-works">
          <div className="landing-section-heading">
            <p className="eyebrow">A SMALL BEGINNING. A LASTING LEGACY.</p>
            <h2>It starts with a conversation.</h2>
            <p>No big project. No perfect words. Just a little curiosity.</p>
          </div>
          <div className="landing-steps">
            {[
              [
                Mic,
                "01",
                "Keep their voice.",
                "Record a conversation, write down a memory, or bring in an old photo.",
              ],
              [
                Heart,
                "02",
                "Connect the stories.",
                "Give memories a home with family profiles, topics, and a timeline.",
              ],
              [
                Search,
                "03",
                "Come back to them.",
                "Find a little detail, ask a question, or hear their voice all over again.",
              ],
            ].map(([Icon, n, title, body]) => {
              const I = Icon as typeof Mic;
              return (
                <article key={String(n)}>
                  <span className="step-number">{String(n)}</span>
                  <I size={28} />
                  <h3>{String(title)}</h3>
                  <p>{String(body)}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="landing-privacy" id="privacy">
          <div>
            <p className="eyebrow">A PRIVATE PLACE FOR YOUR PEOPLE</p>
            <h2>
              Your family’s stories
              <br />
              belong to <em>your family.</em>
            </h2>
            <p>
              No sign-up. No tracking. No cloud database. The app runs in your
              browser, and every story, recording, and backup is stored on your
              device.
            </p>
            <p>
              Download a complete archive whenever you want. Move it to another
              device, keep a copy for the future, or run the open-source app
              yourself.
            </p>
            <Link href="/settings" className="text-button">
              Explore your archive settings <ArrowRight size={16} />
            </Link>
          </div>
          <div className="privacy-letter">
            <LockKeyhole size={31} />
            <h3>
              Some things
              <br />
              are too personal
              <br />
              for the cloud.
            </h3>
            <span>Your memories never leave this browser.</span>
          </div>
        </section>
        <section className="landing-final">
          <Sprout size={33} />
          <h2>There’s still so much to ask.</h2>
          <p>Start with someone you love.</p>
          <Link href="/archive/people" className="button primary">
            Make room for their story <ArrowRight size={17} />
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        <span>Know Your Parents · A little closer, always.</span>
        <span>Local-first. Open source. Yours to keep.</span>
      </footer>
    </div>
  );
}
function App() {
  const location = useLocation();
  const [problem, setProblem] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);
  const [revision, setRevision] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    readArchive()
      .then(() => setReady(true))
      .catch((e) =>
        setProblem(
          e instanceof Error ? e.message : "Device storage is unavailable.",
        ),
      );
  }, []);
  const data = useLiveQuery(async () => {
    if (!ready) return undefined;
    try {
      const archive = await readArchive();
      await prepareMediaUrls();
      return { ...archive, backups: await listBackups() };
    } catch (e) {
      setProblem(
        e instanceof Error ? e.message : "Could not open local storage.",
      );
      return undefined;
    }
  }, [revision, ready]);
  useEffect(() => {
    const refresh = () => setRevision((r) => r + 1);
    const online = () => setOffline(!navigator.onLine);
    window.addEventListener("archive-refresh", refresh);
    window.addEventListener("online", online);
    window.addEventListener("offline", online);
    return () => {
      window.removeEventListener("archive-refresh", refresh);
      window.removeEventListener("online", online);
      window.removeEventListener("offline", online);
    };
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `Know Your Parents${location.pathname === "/" ? " — Keep their stories close." : " — Your family archive"}`;
  }, [location.pathname]);
  const pages = {
    "/archive": "home",
    "/archive/people": "people",
    "/archive/memories": "memories",
    "/archive/timeline": "timeline",
    "/archive/search": "search",
    "/archive/ask": "ask",
    "/archive/capture": "capture",
    "/settings": "settings",
  } as const;
  const page = pages[location.pathname as keyof typeof pages];
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      {offline && (
        <div className="offline-banner">
          You’re offline. Your archive is right here, and changes are still
          saved on this device.
        </div>
      )}
      {location.pathname === "/" ? (
        <Landing />
      ) : problem ? (
        <main className="empty-state">
          <h1>We couldn’t open device storage.</h1>
          <p>{problem}</p>
          <p>
            Use a browser with local storage enabled. Private browsing may limit
            storage.
          </p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </main>
      ) : !page ? (
        <main className="empty-state">
          <h1>This page isn’t in the family album.</h1>
          <Link href="/archive" className="button primary">
            Return to your archive
          </Link>
        </main>
      ) : !data ? (
        <div className="page-loading" role="status">
          <Sprout size={35} />
          <p>Opening a little piece of home…</p>
        </div>
      ) : (
        <FamilyWorkspace
          key={location.pathname}
          page={page}
          archive={data.archive}
          backups={data.backups}
          hash={data.hash}
          integrity={data.integrityCheckPassed}
          prompt={location.searchParams.get("prompt") || ""}
          initialPerson={location.searchParams.get("personId") || ""}
          initialStory={location.searchParams.get("storyId") || ""}
          initialTag={location.searchParams.get("tag") || ""}
          initialQuery={location.searchParams.get("q") || ""}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
