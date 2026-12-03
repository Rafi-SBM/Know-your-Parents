import { tr } from "@/lib/i18n";
import { initializeInterfaceLanguage } from "@/lib/i18n";
import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { useLiveQuery } from "dexie-react-hooks";
import { BookOpen } from "lucide-react";
import {
  FeatureWorkspace,
  FEATURE_PAGES,
} from "./components/feature-workspace";
import { FamilyWorkspace } from "./components/family-workspace";
import { LandingPage } from "./components/landing-page";
import { readArchive, listBackups, prepareMediaUrls } from "./lib/local-store";
import Link, { useLocation } from "./lib/navigation";
import "./app/globals.css";
import "./app/indic-fonts.css";

function ArchiveApp() {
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
    document.title = "Know Your Parents — Family archive";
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
  const feature =
    location.pathname in FEATURE_PAGES
      ? (location.pathname as keyof typeof FEATURE_PAGES)
      : null;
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
        {tr("Skip to content")}
      </a>
      {offline && (
        <div className="offline-banner">
          {tr(
            "You’re offline. Your archive is right here, and changes are still saved on this device.",
          )}
        </div>
      )}
      {problem ? (
        <main className="empty-state">
          <h1>{tr("We couldn’t open device storage.")}</h1>
          <p>{tr(problem)}</p>
          <p>
            {tr(
              "Use a browser with local storage enabled. Private browsing may limit storage.",
            )}
          </p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            {tr("Try again")}
          </button>
        </main>
      ) : !page && !feature ? (
        <main className="empty-state">
          <h1>{tr("Page not found.")}</h1>
          <Link href="/archive" className="button primary">
            {tr("Return to your archive")}
          </Link>
        </main>
      ) : !data ? (
        <div className="page-loading" role="status">
          <BookOpen size={32} />
          <p>{tr("Loading your archive…")}</p>
        </div>
      ) : feature ? (
        <FeatureWorkspace
          key={location.pathname}
          path={feature}
          archive={data.archive}
        />
      ) : (
        <FamilyWorkspace
          key={`${location.pathname}${location.search}`}
          page={page!}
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
function App() {
  useTranslation();
  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/") {
      window.scrollTo(0, 0);
      document.title = "Know Your Parents — There’s more to their story";
    }
  }, [location.pathname]);
  return location.pathname === "/" ? <LandingPage /> : <ArchiveApp />;
}
await initializeInterfaceLanguage();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
