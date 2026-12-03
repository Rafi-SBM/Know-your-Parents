import { tr } from "@/lib/i18n";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Camera,
  HardDrive,
  Heart,
  LockKeyhole,
  Mic,
  Network,
  Quote,
} from "lucide-react";
import Link from "@/lib/navigation";
import { ArchiveMark } from "./workspace-shell";
import { LanguageSelector } from "./language-selector";
import "./landing-page.css";

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView();
}

function FamilyPortrait() {
  return (
    <svg viewBox="0 0 360 290" fill="none" aria-hidden="true">
      <path fill="#E6EFDF" d="M0 0h360v290H0z" />
      <circle cx="292" cy="58" r="31" fill="#FFF4C7" />
      <path
        d="M0 210c49-37 88-26 131-9 60 24 111-36 229-17v106H0V210Z"
        fill="#BED2B1"
      />
      <path
        d="M27 290v-40c0-48 36-79 81-79s82 31 82 79v40H27Z"
        fill="#4C6E82"
      />
      <path d="M90 167h37v42c-13 15-26 15-37 0v-42Z" fill="#B9825E" />
      <path
        d="M64 95c0-36 23-58 48-58 32 0 49 22 49 58v31c0 35-21 59-49 59s-48-24-48-59V95Z"
        fill="#D6A782"
      />
      <path
        d="M60 109V88c0-36 22-59 53-59 34 0 54 25 54 57v27l-16-14-5-29c-18 16-40 22-68 20l-3 21-15-2Z"
        fill="#E3DFD3"
      />
      <path
        d="M82 116h22m15 0h23m-37 0h13"
        stroke="#4E4945"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="80"
        y="108"
        width="27"
        height="19"
        rx="6"
        stroke="#4E4945"
        strokeWidth="3"
      />
      <rect
        x="116"
        y="108"
        width="27"
        height="19"
        rx="6"
        stroke="#4E4945"
        strokeWidth="3"
      />
      <path
        d="M103 148c6 5 13 5 19 0"
        stroke="#81523E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="m77 211 32 23 31-23M108 235v55"
        stroke="#87A0AF"
        strokeWidth="3"
      />
      <path
        d="M174 290v-40c0-50 31-77 76-77 44 0 79 28 79 77v40H174Z"
        fill="#AA5D42"
      />
      <path
        d="M192 109c0-48 25-78 59-78 33 0 58 30 58 78v85H192v-85Z"
        fill="#E2DCD2"
      />
      <path d="M235 165h34v39c-11 15-23 15-34 0v-39Z" fill="#B9825E" />
      <path
        d="M211 91c0-30 17-49 41-49s42 19 42 49v37c0 32-18 56-42 56s-41-24-41-56V91Z"
        fill="#D6A782"
      />
      <path
        d="M203 100c-2-41 16-67 49-67 35 0 51 28 49 67l-15-9c-2-15-13-31-22-36-11 22-29 34-61 45Z"
        fill="#EEE8DE"
      />
      <path
        d="M228 117h5m35 0h5m-30 32c6 5 13 5 19 0"
        stroke="#81523E"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="m220 207 32 25 31-25" stroke="#D89A7F" strokeWidth="3" />
      <path
        d="M133 278c22-15 53-17 78-6"
        stroke="#D6A782"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M163 275c12-5 23-5 34-1"
        stroke="#B9825E"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MemoryScene({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`memory-scene ${compact ? "memory-scene--compact" : ""}`}
      role="img"
      aria-label={tr(
        "An illustrated family portrait, a voice waveform, and a question about childhood, brought together in a personal archive.",
      )}
    >
      <div className="scene-circle" />
      <svg className="scene-thread" viewBox="0 0 560 540" aria-hidden="true">
        <path
          d="M90 76C-19 225 79 480 278 465c218-15 281-214 168-320C346 50 274 70 244 102"
          fill="none"
          stroke="#ADC6E7"
          strokeWidth="2"
          strokeDasharray="4 7"
        />
      </svg>
      <div className="scene-photo">
        <FamilyPortrait />
        <span>{tr("A lifetime in the little things.")}</span>
      </div>
      <div className="scene-audio">
        <span className="scene-mic">
          <Mic size={22} />
        </span>
        <div>
          <strong>{tr("Their voice. Kept close.")}</strong>
          <span className="scene-wave">
            {[
              9, 16, 24, 12, 30, 20, 36, 17, 27, 12, 20, 33, 18, 9, 25, 15, 31,
              20, 11, 18,
            ].map((height, i) => (
              <i key={i} style={{ height }} />
            ))}
          </span>
        </div>
      </div>
      <div className="scene-question">
        <Quote size={19} />
        <p>{tr("What was home like when you were little?")}</p>
        <span>{tr("One question. A whole story.")}</span>
      </div>
      <span className="scene-book">
        <BookOpen size={22} /> {tr("For the next generation")}
      </span>
      <span className="scene-flower" aria-hidden="true">
        ✳
      </span>
    </div>
  );
}

const features = [
  {
    title: "Start with a conversation.",
    description:
      "Choose a topic and follow thoughtful questions. Record, pause, and pick up where you left off.",
    label: "Guided interviews",
    href: "/archive/interview",
    Icon: Mic,
    color: "blue",
  },
  {
    title: "Give old photos a voice.",
    description:
      "Put names to faces, add dates and places, and record the story behind the photograph.",
    label: "Photo stories",
    href: "/archive/photos",
    Icon: Camera,
    color: "peach",
  },
  {
    title: "See how everyone connects.",
    description:
      "Explore your family tree and the memories that bring each person to life.",
    label: "Family tree",
    href: "/archive/tree",
    Icon: Network,
    color: "green",
  },
  {
    title: "Find their words again.",
    description:
      "Turn recordings into editable text with an optional speech model that runs on your device.",
    label: "Offline transcription",
    href: "/archive/transcribe",
    Icon: AudioLines,
    color: "lavender",
  },
  {
    title: "Make something to keep.",
    description:
      "Choose your memories and photographs, then print a family book or save it as a PDF.",
    label: "Family books",
    href: "/archive/book",
    Icon: BookOpen,
    color: "yellow",
  },
] as const;

export function LandingPage() {
  const { i18n } = useTranslation();
  return (
    <div className="welcome-page">
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {tr("Skip to content")}
      </a>
      <header className="welcome-header">
        <Link
          href="/"
          className="brand"
          aria-label={"Know Your Parents: " + tr("Overview")}
          onClick={() => window.scrollTo(0, 0)}
        >
          <ArchiveMark />
          <span>{tr("Know Your Parents")}</span>
        </Link>
        <nav aria-label={tr("Welcome navigation")}>
          <button onClick={() => scrollToSection("welcome-features")}>
            {tr("What you can keep")}
          </button>
          <button onClick={() => scrollToSection("welcome-how")}>
            {tr("How it works")}
          </button>
          <button onClick={() => scrollToSection("welcome-privacy")}>
            {tr("Privacy")}
          </button>
        </nav>
        <LanguageSelector />
        <Link className="button secondary" href="/archive">
          {tr("Open archive")} <ArrowRight size={17} />
        </Link>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="welcome-hero">
          <div className="welcome-hero-copy">
            <span className="welcome-eyebrow">
              <Heart size={15} /> {tr("A little closer to your roots")}
            </span>
            <h1
              className={
                i18n.language !== "en" ? "welcome-localized-title" : undefined
              }
            >
              {i18n.language === "en" ? (
                <>
                  There’s more
                  <br />
                  to their <span>story.</span>
                </>
              ) : (
                tr("There’s more to their story.")
              )}
            </h1>
            <p>
              {tr(
                "The childhood adventures. The first job. The recipe only they know. Make a little space for the stories that make your family, yours.",
              )}
            </p>
            <Link href="/archive/people" className="button primary">
              {tr("Start your family archive")} <ArrowRight size={19} />
            </Link>
            <span className="welcome-hero-note">
              <LockKeyhole size={15} />{" "}
              {tr("Free to use. No account. Only on your device.")}
            </span>
          </div>
          <MemoryScene />
        </section>
        <div className="welcome-promise">
          <span>{tr("Made for real conversations.")}</span>
          <span>{tr("Built for your privacy.")}</span>
          <span>{tr("Kept for the next generation.")}</span>
        </div>
        <section className="welcome-section" id="welcome-features">
          <div className="welcome-section-heading">
            <h2>
              {tr("A voice. A face.")}
              <br />
              {tr("A whole life to discover.")}
            </h2>
            <p>
              {tr(
                "Bring conversations, photographs, and family connections together in one place that belongs to you.",
              )}
            </p>
          </div>
          <div className="welcome-features">
            {features.map(
              ({ title, description, label, href, Icon, color }) => (
                <Link
                  className={`welcome-feature welcome-feature--${color}`}
                  href={href}
                  key={href}
                >
                  <span className="welcome-feature-icon">
                    <Icon size={27} strokeWidth={1.6} />
                  </span>
                  <h3>{tr(title)}</h3>
                  <p>{tr(description)}</p>
                  <span className="welcome-feature-link">
                    {tr(label)}
                    <ArrowRight size={19} />
                  </span>
                </Link>
              ),
            )}
          </div>
        </section>
        <section className="welcome-how welcome-section" id="welcome-how">
          <span className="welcome-eyebrow">
            {tr("A few minutes is a good beginning")}
          </span>
          <h2>{tr("Ask a little. Discover a lot.")}</h2>
          <div className="welcome-steps">
            {[
              [
                "01",
                "Add someone you love.",
                "Start with a name. Build out their profile and family connections as you go.",
              ],
              [
                "02",
                "Let the conversation wander.",
                "Follow a question, open an old photograph, or simply listen. Save the moments that matter.",
              ],
              [
                "03",
                "Come back to their story.",
                "Find a memory, listen again, or make a book to share in person. Download backups to keep another copy.",
              ],
            ].map(([number, title, description]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{tr(title)}</h3>
                <p>{tr(description)}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="welcome-privacy" id="welcome-privacy">
          <div className="welcome-privacy-symbol">
            <HardDrive size={44} strokeWidth={1.3} />
            <LockKeyhole size={23} />
          </div>
          <div>
            <span className="welcome-eyebrow">
              {tr("Personal means personal")}
            </span>
            <h2>
              {tr("Your family’s stories.")}
              <br />
              {tr("Your device. Your control.")}
            </h2>
            <p>
              {tr(
                "Your archive is saved in this browser. Stories, photos, recordings, searches, and answers stay on your device. Download a backup whenever you like.",
              )}
            </p>
            <span className="welcome-privacy-facts">
              {tr("No accounts · No cloud database · No tracking")}
            </span>
            <p className="welcome-model-note">
              {tr(
                "Want transcription? Download the optional speech model once. Your recordings are processed on your device.",
              )}
            </p>
          </div>
        </section>
        <section className="welcome-final">
          <Heart size={30} strokeWidth={1.4} />
          <h2>
            {tr("The best time to ask")}
            <br />
            {tr("is the next time you’re together.")}
          </h2>
          <Link className="button primary" href="/archive/people">
            {tr("Begin with someone you love")} <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer className="welcome-footer">
        <Link href="/" className="brand" onClick={() => window.scrollTo(0, 0)}>
          <ArchiveMark />
          <span>{tr("Know Your Parents")}</span>
        </Link>
        <p>
          {tr("Independent, open-source software.")}
          <br />
          {tr("Made for families. Kept on your device.")}
        </p>
        <Link href="/archive">
          {tr("Open your archive")} <ArrowRight size={16} />
        </Link>
      </footer>
    </div>
  );
}

export function ArchiveWelcome({ hasPeople }: { hasPeople: boolean }) {
  return (
    <section className="archive-welcome">
      <div>
        <span className="welcome-eyebrow">
          {tr("Every family has a story")}
        </span>
        <h2>
          {tr("A little question.")}
          <br />
          {tr("A memory to keep.")}
        </h2>
        <p>
          {tr(
            "Start with someone you love. Ask about their childhood, open an old photograph, or save a story in their own words.",
          )}
        </p>
        <Link
          href={hasPeople ? "/archive/interview" : "/archive/people"}
          className="button primary"
        >
          {hasPeople ? tr("Start a conversation") : tr("Add someone you love")}
          <ArrowRight size={17} />
        </Link>
        <Link className="archive-welcome-about" href="/">
          {tr("Get to know the app")} <ArrowRight size={15} />
        </Link>
      </div>
      <MemoryScene compact />
    </section>
  );
}
