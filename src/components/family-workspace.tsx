"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "@/lib/navigation";
import { useRouter } from "@/lib/navigation";
import {
  ArrowRight,
  Plus,
  X,
  Mic,
  Square,
  Upload,
  FileText,
  Headphones,
  Image as ImageIcon,
  Search,
  Pencil,
  Trash2,
  Download,
  Check,
  ShieldCheck,
  Quote,
  Sprout,
  Heart,
  Users,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Loader2,
  LockKeyhole,
} from "lucide-react";
import {
  mutateArchive,
  saveMemory,
  restoreBackup,
  importArchive,
  exportJson,
  exportCsv,
  downloadFile,
  mediaUrl,
} from "@/lib/local-store";
import { validateArchive } from "@/lib/archive-schema";
import { answerArchiveQuestion } from "@/lib/advisor";
import { WorkspaceShell } from "./workspace-shell";
import type {
  FamilyArchive,
  Person,
  Story,
  LifeEvent,
  BackupSnapshot,
} from "@/lib/archive-types";
import type { AdvisorResponse } from "@/lib/advisor-types";
import { queryArchiveMemories } from "@/lib/retrieval";
import { synthesizeTimeline } from "@/lib/timeline";

type Page =
  | "home"
  | "people"
  | "memories"
  | "timeline"
  | "search"
  | "ask"
  | "capture"
  | "settings";
const name = (p?: Person) =>
  p
    ? p.preferredName || `${p.givenName} ${p.familyName}`.trim()
    : "Family member";
const date = (d?: string) =>
  d
    ? /^\d{4}$/.test(d)
      ? d
      : new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
    : "Date unknown";
const initials = (p: Person) =>
  `${p.givenName[0] || ""}${p.familyName[0] || ""}`.toUpperCase();
function Status({
  children,
  error = false,
}: {
  children: React.ReactNode;
  error?: boolean;
}) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`status-message ${error ? "error" : ""}`}
    >
      {children}
    </p>
  );
}
function Empty({
  title,
  body,
  href,
  label,
}: {
  title: string;
  body: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-symbol">
        <Sprout size={32} />
      </span>
      <h2>{title}</h2>
      <p>{body}</p>
      {href && (
        <Link className="button primary" href={href}>
          {label}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="archive-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-button"
          onClick={close}
          aria-label="Close dialog"
        >
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function PersonSelect({
  people,
  value,
  onChange,
  label = "Family member",
  all = false,
}: {
  people: Person[];
  value: string;
  onChange: (s: string) => void;
  label?: string;
  all?: boolean;
}) {
  return (
    <label className="field">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={!all}
      >
        <option value="">{all ? "Everyone" : "Choose a person"}</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {name(p)}
          </option>
        ))}
      </select>
    </label>
  );
}
export function FamilyWorkspace({
  archive,
  page,
  backups = [],
  integrity = true,
  hash = "",
  prompt = "",
  initialPerson = "",
  initialStory = "",
  initialQuery = "",
  initialTag = "",
}: {
  archive: FamilyArchive;
  page: Page;
  backups?: BackupSnapshot[];
  integrity?: boolean;
  hash?: string;
  prompt?: string;
  initialPerson?: string;
  initialStory?: string;
  initialQuery?: string;
  initialTag?: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [personEditor, setPersonEditor] = useState<Person | null | undefined>(
    undefined,
  );
  const [storyEditor, setStoryEditor] = useState<Story | null>(null);
  const [selectedStory, setSelectedStory] = useState(initialStory);
  const [eventEditor, setEventEditor] = useState<LifeEvent | null | undefined>(
    undefined,
  );
  const [filter, setFilter] = useState(initialPerson);
  const [tag, setTag] = useState(initialTag);
  const [query, setQuery] = useState(initialQuery);
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<
    Array<{ question: string; response: AdvisorResponse }>
  >([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const peopleById = useMemo(
    () => new Map(archive.people.map((p) => [p.id, p])),
    [archive.people],
  );
  const viewed = archive.stories.find((s) => s.id === selectedStory);
  const titles: Record<Page, [string, string]> = {
    home: [
      "Every family has a story.",
      "A little closer to the people who made you.",
    ],
    people: [
      "The people who made you.",
      "Connect the names, the faces, and the stories between them.",
    ],
    memories: [
      "The moments we keep.",
      "Their words. Their voices. Always here to return to.",
    ],
    timeline: [
      "A life, in little moments.",
      "Follow the milestones that connect your family’s generations.",
    ],
    search: [
      "Find a little piece of home.",
      "Search names, places, topics, or a question in your own words.",
    ],
    ask: [
      "Let the stories answer.",
      "Explore what your family has shared, with a source for every answer.",
    ],
    capture: [
      "Some stories deserve to stay.",
      "Write it down. Keep their voice. Save a moment for the next generation.",
    ],
    settings: [
      "Yours, for the long run.",
      "Manage your archive, download a copy, or return to an earlier version.",
    ],
  };
  async function mutate(
    entity: string,
    action: string,
    value?: unknown,
    id?: string,
  ) {
    setBusy(true);
    setMessage("");
    try {
      await mutateArchive(
        entity,
        action,
        value as Person | Story | LifeEvent | { displayName: string },
        id,
        archive.updatedAt,
      );
      router.refresh();
      setError(false);
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save.");
      setError(true);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function remove(entity: string, id: string) {
    if (
      !window.confirm(
        `Remove this ${entity === "person" ? "family member" : entity === "event" ? "milestone" : "memory"}? A backup will be kept in Settings.`,
      )
    )
      return;
    if (await mutate(entity, "delete", undefined, id)) {
      setSelectedStory("");
      setMessage("Removed. Your previous archive is available in backups.");
    }
  }
  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true);
    setMessage("");
    const q = question.trim();
    try {
      const result = await answerArchiveQuestion(
        archive,
        q,
        filter || undefined,
      );
      setChat((c) => [...c, { question: q, response: result }]);
      setQuestion("");
      setTimeout(
        () =>
          bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
          }),
        100,
      );
    } catch (e) {
      setError(true);
      setMessage(e instanceof Error ? e.message : "Could not search archive.");
    } finally {
      setBusy(false);
    }
  }
  function storyCard(s: Story, index: number = 0) {
    const p = peopleById.get(s.personId);
    const media = archive.media.find((m) => s.mediaIds.includes(m.id));
    return (
      <article key={s.id} className="memory-card">
        <button
          className={`memory-art art-${index % 4}`}
          onClick={() => setSelectedStory(s.id)}
          aria-label={`Read ${s.title}`}
        >
          {media?.type === "photo" ? (
            <img src={mediaUrl(media.url)} alt={media.title} />
          ) : (
            <>
              <span className="art-lines" />
              {media?.type === "audio" ? (
                <Headphones size={38} />
              ) : (
                <Quote size={37} />
              )}
              <span className="art-caption">
                {media?.type === "audio"
                  ? "A VOICE TO REMEMBER"
                  : "A STORY WORTH KEEPING"}
              </span>
            </>
          )}
          <span className="art-type">
            {media?.type === "audio" ? (
              <Mic size={12} />
            ) : (
              <FileText size={12} />
            )}{" "}
            {media?.type || "Story"}
          </span>
        </button>
        <div className="memory-body">
          <div className="memory-person">
            <span className={`small-avatar tone-${index % 4}`}>
              {p ? initials(p) : "F"}
            </span>
            {name(p)}
            <span className="memory-date">{date(s.capturedAt)}</span>
          </div>
          <button
            className="title-button"
            onClick={() => setSelectedStory(s.id)}
          >
            <h3>{s.title}</h3>
          </button>
          <p className="memory-excerpt">{s.narrative}</p>
          <div className="memory-card-bottom">
            <div className="tag-list">
              {s.tags.slice(0, 2).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTag(t);
                    if (page !== "memories")
                      router.push(
                        `/archive/memories?tag=${encodeURIComponent(t)}`,
                      );
                  }}
                  className="tag"
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              className="icon-button"
              aria-label={`Open ${s.title}`}
              onClick={() => setSelectedStory(s.id)}
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </article>
    );
  }
  const visible = archive.stories
    .filter(
      (s) =>
        (!filter || s.personId === filter) && (!tag || s.tags.includes(tag)),
    )
    .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
  const matches = query.trim()
    ? queryArchiveMemories(
        {
          ...archive,
          stories: filter
            ? archive.stories.filter((s) => s.personId === filter)
            : archive.stories,
        },
        query,
        filter || undefined,
        10000,
      ).matches
    : [];
  return (
    <WorkspaceShell
      title={titles[page][0]}
      description={titles[page][1]}
      action={
        ["home", "memories"].includes(page) ? (
          <Link className="button primary" href="/archive/capture">
            <Plus size={17} />
            Preserve a memory
          </Link>
        ) : page === "people" ? (
          <button
            className="button primary"
            onClick={() => setPersonEditor(null)}
          >
            <Plus size={17} />
            Add a person
          </button>
        ) : page === "timeline" ? (
          <button
            className="button primary"
            onClick={() => setEventEditor(null)}
            disabled={!archive.people.length}
          >
            <Plus size={17} />
            Add a milestone
          </button>
        ) : undefined
      }
    >
      {message && <Status error={error}>{message}</Status>}
      {page === "home" && (
        <>
          <section className="welcome-story">
            <div className="welcome-copy">
              <span className="eyebrow">THE BEST TIME TO ASK IS NOW</span>
              <h2>
                Before they were your parents,
                <br />
                they were <em>people with stories.</em>
              </h2>
              <p>
                Make room for a conversation. The everyday details
                <br className="desktop-only" /> are often the ones we treasure
                most.
              </p>
              <Link
                href={
                  archive.people.length ? "/archive/capture" : "/archive/people"
                }
                className="button light"
              >
                {archive.people.length
                  ? "Save a little of their world"
                  : "Begin with someone you love"}
                <ArrowRight size={17} />
              </Link>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="keepsake-paper paper-back">
                <Sprout size={43} />
                <span>ROOTED IN LOVE</span>
              </div>
              <div className="keepsake-paper paper-front">
                <span className="paper-label">A NOTE FOR THE FUTURE</span>
                <Quote size={32} />
                <p>
                  “Tell me about
                  <br />
                  the home you
                  <br />
                  grew up in.”
                </p>
                <span className="paper-signature">
                  a good place to begin ↗
                </span>
              </div>
              <span className="art-star">✳</span>
            </div>
          </section>
          <div className="archive-stats">
            <Link href="/archive/people">
              <span className="stat-icon">
                <Users size={23} />
              </span>
              <div>
                <strong>{archive.people.length}</strong>
                <span>People, connected</span>
              </div>
              <ChevronRight size={17} />
            </Link>
            <Link href="/archive/memories">
              <span className="stat-icon peach">
                <BookOpen size={23} />
              </span>
              <div>
                <strong>{archive.stories.length}</strong>
                <span>Memories, preserved</span>
              </div>
              <ChevronRight size={17} />
            </Link>
            <Link href="/archive/timeline">
              <span className="stat-icon sage">
                <CalendarDays size={23} />
              </span>
              <div>
                <strong>{archive.events.length}</strong>
                <span>Milestones, remembered</span>
              </div>
              <ChevronRight size={17} />
            </Link>
          </div>
          <div className="section-heading">
            <div>
              <p className="eyebrow">A GROWING COLLECTION</p>
              <h2>Recently tucked away</h2>
            </div>
            <Link href="/archive/memories">
              All memories <ArrowRight size={16} />
            </Link>
          </div>
          {archive.stories.length ? (
            <div className="memory-grid">
              {visible.slice(0, 3).map(storyCard)}
            </div>
          ) : (
            <Empty
              title="The first page is yours to write."
              body="Start with a family member, then preserve a memory in their own words."
              href={
                archive.people.length ? "/archive/capture" : "/archive/people"
              }
              label={
                archive.people.length
                  ? "Preserve your first memory"
                  : "Add your first person"
              }
            />
          )}
          <section className="question-spotlight">
            <div className="spotlight-icon">
              <MessageIcon />
            </div>
            <div>
              <p className="eyebrow">A QUESTION FOR YOUR NEXT CONVERSATION</p>
              <h2>“What’s something you wish you’d asked your parents?”</h2>
              <p>Sometimes, one small question opens a whole new chapter.</p>
            </div>
            <Link
              href="/archive/capture?prompt=What%E2%80%99s%20something%20you%20wish%20you%E2%80%99d%20asked%20your%20parents%3F"
              className="button secondary"
            >
              Start here <ArrowRight size={16} />
            </Link>
          </section>
        </>
      )}
      {page === "people" && (
        <>
          {!archive.people.length ? (
            <Empty
              title="Who does your story begin with?"
              body="Add a parent, grandparent, sibling, or someone who feels like family."
            />
          ) : (
            <div className="people-grid">
              {archive.people.map((p, i) => (
                <article key={p.id} className="person-card">
                  <div className="person-card-top">
                    <span className={`person-avatar tone-${i % 4}`}>
                      {initials(p)}
                    </span>
                    <button
                      className="icon-button"
                      aria-label={`Edit ${name(p)}`}
                      onClick={() => setPersonEditor(p)}
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                  <span className="eyebrow">
                    {p.relationshipToYou || "FAMILY"}
                  </span>
                  <h2>{name(p)}</h2>
                  <p className="muted">
                    {p.birthDate
                      ? `Born ${date(p.birthDate)}`
                      : "A life worth knowing"}
                    {p.birthPlace ? ` · ${p.birthPlace}` : ""}
                  </p>
                  {!p.isLiving && (
                    <span className="tag memorial">In loving memory</span>
                  )}
                  <p className="person-bio">
                    {p.biography ||
                      "There’s so much more to their story. Start a conversation."}
                  </p>
                  <div className="person-relations">
                    {p.parentIds.length > 0 && (
                      <p>
                        Parents:{" "}
                        {p.parentIds
                          .map((id) => name(peopleById.get(id)))
                          .join(", ")}
                      </p>
                    )}
                    {p.spouseIds.length > 0 && (
                      <p>
                        Partner:{" "}
                        {p.spouseIds
                          .map((id) => name(peopleById.get(id)))
                          .join(", ")}
                      </p>
                    )}
                    {p.childIds.length > 0 && (
                      <p>
                        Children:{" "}
                        {p.childIds
                          .map((id) => name(peopleById.get(id)))
                          .join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="person-card-footer">
                    <Link href={`/archive/memories?personId=${p.id}`}>
                      {p.storyIds.length} memories <ArrowRight size={14} />
                    </Link>
                    <button
                      className="icon-button danger"
                      aria-label={`Remove ${name(p)}`}
                      disabled={busy}
                      onClick={() => remove("person", p.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="gentle-note">
            <Heart size={18} />
            Family is more than a family tree. Add everyone whose story belongs
            here.
          </div>
        </>
      )}
      {page === "memories" && (
        <>
          <div className="filter-bar">
            <div className="filter-tags">
              <button
                className={`filter-pill ${!tag ? "active" : ""}`}
                onClick={() => setTag("")}
              >
                All memories <span>{archive.stories.length}</span>
              </button>
              {archive.tags.map((t) => (
                <button
                  key={t}
                  className={`filter-pill ${tag === t ? "active" : ""}`}
                  onClick={() => setTag(tag === t ? "" : t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <PersonSelect
              people={archive.people}
              value={filter}
              onChange={setFilter}
              all
              label="Stories from"
            />
          </div>
          {visible.length ? (
            <div className="memory-grid">{visible.map(storyCard)}</div>
          ) : (
            <Empty
              title={
                archive.stories.length
                  ? "No memories in this chapter yet."
                  : "A little collection of everything that matters."
              }
              body={
                archive.stories.length
                  ? "Try another topic or family member."
                  : "Preserve a story, a voice recording, a photo, or a handwritten note."
              }
              href="/archive/capture"
              label="Preserve a memory"
            />
          )}
        </>
      )}
      {page === "capture" && (
        <Capture
          archive={archive}
          prompt={prompt}
          initialPerson={initialPerson}
        />
      )}
      {page === "search" && (
        <>
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              router.replace(`/archive/search?q=${encodeURIComponent(query)}`);
            }}
          >
            <Search size={22} />
            <input
              aria-label="Search your family archive"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="A place, a person, a little detail you remember…"
            />
            <button className="button primary">Search</button>
          </form>
          <PersonSelect
            people={archive.people}
            value={filter}
            onChange={setFilter}
            all
            label="Narrow to a person"
          />
          {query ? (
            <>
              <div className="section-heading">
                <h2>
                  {matches.length}{" "}
                  {matches.length === 1 ? "memory" : "memories"} found
                </h2>
              </div>
              {matches.length ? (
                <div className="search-results">
                  {matches.map((m) => (
                    <button
                      className="search-result"
                      key={m.storyId}
                      onClick={() => setSelectedStory(m.storyId)}
                    >
                      <span className="eyebrow">{m.personName}</span>
                      <h2>{m.title}</h2>
                      <p>{m.excerpt}</p>
                      <span className="source-label">
                        <FileText size={13} />
                        From your saved memories <ArrowRight size={15} />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <Empty
                  title="That story hasn’t been told here yet."
                  body="Try a name, a shorter phrase, a place, or a topic from your archive."
                />
              )}
            </>
          ) : (
            <div className="search-suggestions">
              <p className="muted">A few places to begin</p>
              {["childhood", "family traditions", "school", "first job"].map(
                (q) => (
                  <button
                    key={q}
                    className="filter-pill"
                    onClick={() => setQuery(q)}
                  >
                    {q}
                    <ArrowRight size={13} />
                  </button>
                ),
              )}
            </div>
          )}
        </>
      )}
      {page === "ask" && (
        <div className="ask-layout">
          <div className="conversation">
            <div className="assistant-intro">
              <span className="assistant-icon">
                <Sprout size={27} />
              </span>
              <h2>A conversation with your family’s stories.</h2>
              <p>
                I look through the memories you’ve saved and bring back their
                own words. When a story isn’t here, I’ll tell you.
              </p>
            </div>
            {chat.map((c, i) => (
              <div key={i} className="chat-turn">
                <p className="user-question">{c.question}</p>
                <div className="assistant-response">
                  <span className="eyebrow">FROM YOUR ARCHIVE</span>
                  <p className="answer-text">{c.response.answer}</p>
                  {c.response.citations.length > 0 && (
                    <div className="citations">
                      {c.response.citations.map((s) => (
                        <button
                          key={s.storyId}
                          onClick={() => setSelectedStory(s.storyId)}
                        >
                          <FileText size={15} />
                          <span>
                            {s.title}
                            <small>{s.personName}</small>
                          </span>
                          <ArrowRight size={15} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <p className="loading-line">
                <Loader2 className="spin" size={17} />
                Looking through your memories…
              </p>
            )}
            <div ref={bottomRef} />
            <form className="ask-form" onSubmit={ask}>
              <PersonSelect
                people={archive.people}
                value={filter}
                onChange={setFilter}
                all
                label="Whose stories?"
              />
              <div className="ask-input">
                <input
                  aria-label="Ask your archive"
                  value={question}
                  maxLength={2000}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="What would you like to know?"
                  required
                />
                <button
                  className="button primary"
                  disabled={busy || !question.trim()}
                >
                  Ask <ArrowRight size={16} />
                </button>
              </div>
              <p className="tiny-muted">
                <LockKeyhole size={11} />
                Answers use saved stories. Search and answers run entirely on
                this device.
              </p>
            </form>
          </div>
          <aside className="ask-aside">
            <span className="eyebrow">FOLLOW YOUR CURIOSITY</span>
            <h3>A few things to ask</h3>
            {[
              "What was childhood like?",
              "What family traditions should we keep?",
              "Tell me about their first job.",
            ].map((q) => (
              <button key={q} onClick={() => setQuestion(q)}>
                {q}
                <ArrowRight size={15} />
              </button>
            ))}
            <div className="gentle-note">
              <ShieldCheck size={20} />
              Every answer leads back to a memory. Your archive never invents a
              family story.
            </div>
          </aside>
        </div>
      )}
      {page === "timeline" && (
        <Timeline
          archive={archive}
          filter={filter}
          setFilter={setFilter}
          edit={setEventEditor}
          remove={(id) => remove("event", id)}
        />
      )}
      {page === "settings" && (
        <Settings
          archive={archive}
          backups={backups}
          integrity={integrity}
          hash={hash}
          mutate={mutate}
        />
      )}
      {personEditor !== undefined && (
        <Modal
          title={
            personEditor ? "A little more about them" : "Add someone you love"
          }
          close={() => setPersonEditor(undefined)}
        >
          <PersonForm
            person={personEditor}
            people={archive.people}
            busy={busy}
            onSave={async (p) => {
              if (await mutate("person", "save", p)) setPersonEditor(undefined);
            }}
          />
          {message && <Status error={error}>{message}</Status>}
        </Modal>
      )}
      {viewed && (
        <Modal title="A memory, kept close" close={() => setSelectedStory("")}>
          <article className="story-detail">
            <p className="eyebrow">
              {name(peopleById.get(viewed.personId))} ·{" "}
              {date(viewed.capturedAt)}
            </p>
            <h2>{viewed.title}</h2>
            <div className="story-narrative">{viewed.narrative}</div>
            {archive.media
              .filter((m) => viewed.mediaIds.includes(m.id))
              .map((m) => (
                <div className="attachment" key={m.id}>
                  {m.type === "photo" ? (
                    <img src={mediaUrl(m.url)} alt={m.title} />
                  ) : m.type === "audio" ? (
                    <audio controls preload="metadata" src={mediaUrl(m.url)} />
                  ) : m.type === "video" ? (
                    <video controls preload="metadata" src={mediaUrl(m.url)} />
                  ) : null}
                  <a
                    href={mediaUrl(m.url)}
                    download={m.title}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download size={15} />
                    {m.title}
                  </a>
                </div>
              ))}
            <div className="tag-list">
              {viewed.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <p className="tiny-muted">
              Narrated by{" "}
              {viewed.narratorName || name(peopleById.get(viewed.personId))} ·{" "}
              {viewed.privacy === "private" ? "Private" : "Family"} label ·
              Stored on this device.
            </p>
            <div className="form-actions">
              <button
                className="button secondary"
                onClick={() => {
                  setStoryEditor(viewed);
                  setSelectedStory("");
                }}
              >
                <Pencil size={15} />
                Edit memory
              </button>
              <button
                className="button danger-quiet"
                onClick={() => remove("story", viewed.id)}
                disabled={busy}
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>
          </article>
        </Modal>
      )}
      {storyEditor && (
        <Modal title="Edit this memory" close={() => setStoryEditor(null)}>
          <StoryForm
            story={storyEditor}
            people={archive.people}
            busy={busy}
            save={async (s) => {
              if (await mutate("story", "save", s)) setStoryEditor(null);
            }}
          />
          {message && <Status error={error}>{message}</Status>}
        </Modal>
      )}
      {eventEditor !== undefined && (
        <Modal
          title={eventEditor ? "Edit this milestone" : "Add a family milestone"}
          close={() => setEventEditor(undefined)}
        >
          <EventForm
            event={eventEditor}
            people={archive.people}
            busy={busy}
            save={async (e) => {
              if (await mutate("event", "save", e)) setEventEditor(undefined);
            }}
          />
          {message && <Status error={error}>{message}</Status>}
        </Modal>
      )}
    </WorkspaceShell>
  );
}
function MessageIcon() {
  return <Quote size={27} />;
}
function PersonForm({
  person,
  people,
  busy,
  onSave,
}: {
  person: Person | null;
  people: Person[];
  busy: boolean;
  onSave: (p: Person) => void;
}) {
  const [p, setP] = useState<Person>(
    person || {
      id: crypto.randomUUID(),
      givenName: "",
      familyName: "",
      relationshipToYou: "",
      birthPlace: "",
      biography: "",
      isLiving: true,
      consentToShare: false,
      parentIds: [],
      spouseIds: [],
      childIds: [],
      storyIds: [],
      eventIds: [],
    },
  );
  function field(key: keyof Person, value: unknown) {
    setP((p) => ({ ...p, [key]: value }));
  }
  return (
    <form
      className="editor-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(p);
      }}
    >
      <div className="field-grid">
        <label className="field">
          First name
          <input
            autoFocus
            required
            maxLength={100}
            value={p.givenName}
            onChange={(e) => field("givenName", e.target.value)}
            placeholder="Their first name"
          />
        </label>
        <label className="field">
          Last name <span className="optional">optional</span>
          <input
            maxLength={100}
            value={p.familyName}
            onChange={(e) => field("familyName", e.target.value)}
          />
        </label>
      </div>
      <div className="field-grid">
        <label className="field">
          Relationship to you
          <input
            value={p.relationshipToYou || ""}
            onChange={(e) => field("relationshipToYou", e.target.value)}
            placeholder="Mother, grandfather, chosen family…"
          />
        </label>
        <label className="field">
          Birthday <span className="optional">optional</span>
          <input
            type="date"
            value={p.birthDate?.slice(0, 10) || ""}
            onInput={(e) =>
              field("birthDate", e.currentTarget.value || undefined)
            }
            onChange={(e) => field("birthDate", e.target.value || undefined)}
          />
        </label>
      </div>
      <label className="field">
        Place of birth
        <input
          value={p.birthPlace || ""}
          onChange={(e) => field("birthPlace", e.target.value)}
          placeholder="A village, a city, a place called home"
        />
      </label>
      <label className="field">
        A little about them
        <textarea
          rows={3}
          value={p.biography || ""}
          onChange={(e) => field("biography", e.target.value)}
          placeholder="The things that make them, them."
        />
      </label>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={!p.isLiving}
          onChange={(e) => field("isLiving", !e.target.checked)}
        />
        This is a memorial profile
      </label>
      {!p.isLiving && (
        <label className="field">
          Date of passing <span className="optional">optional</span>
          <input
            type="date"
            min={p.birthDate?.slice(0, 10)}
            value={p.deathDate?.slice(0, 10) || ""}
            onInput={(e) =>
              field("deathDate", e.currentTarget.value || undefined)
            }
            onChange={(e) => field("deathDate", e.target.value || undefined)}
          />
        </label>
      )}
      {people.some((x) => x.id !== p.id) && (
        <div className="relationships">
          <h3>Connect their family</h3>
          <p className="tiny-muted">
            Select all that apply. Connections work in both directions.
          </p>
          {(["parentIds", "spouseIds", "childIds"] as const).map((key, i) => (
            <label key={key} className="field">
              {["Parents", "Partner / spouse", "Children"][i]}
              <select
                multiple
                value={p[key]}
                onChange={(e) =>
                  field(
                    key,
                    Array.from(e.target.selectedOptions, (o) => o.value),
                  )
                }
              >
                {people
                  .filter((x) => x.id !== p.id)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {name(x)}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <button className="button primary" disabled={busy}>
        {busy ? "Saving…" : "Save family member"}
        <Check size={16} />
      </button>
    </form>
  );
}
function StoryForm({
  story,
  people,
  busy,
  save,
}: {
  story: Story;
  people: Person[];
  busy: boolean;
  save: (s: Story) => void;
}) {
  const [s, setS] = useState(story);
  const [tags, setTags] = useState(story.tags.join(", "));
  return (
    <form
      className="editor-form"
      onSubmit={(e) => {
        e.preventDefault();
        save({
          ...s,
          tags: [
            ...new Set(
              tags
                .split(",")
                .map((t) => t.trim().toLowerCase())
                .filter(Boolean),
            ),
          ],
        });
      }}
    >
      <label className="field">
        Title
        <input
          autoFocus
          required
          maxLength={500}
          value={s.title}
          onChange={(e) => setS({ ...s, title: e.target.value })}
        />
      </label>
      <PersonSelect
        people={people}
        value={s.personId}
        onChange={(id) => setS({ ...s, personId: id })}
      />
      <label className="field">
        Their story
        <textarea
          required
          rows={8}
          maxLength={100000}
          value={s.narrative}
          onChange={(e) => setS({ ...s, narrative: e.target.value })}
        />
      </label>
      <label className="field">
        Topics, separated by commas
        <input value={tags} onChange={(e) => setTags(e.target.value)} />
      </label>
      <label className="field">
        Privacy label
        <select
          value={s.privacy}
          onChange={(e) =>
            setS({ ...s, privacy: e.target.value as Story["privacy"] })
          }
        >
          <option value="private">Private</option>
          <option value="family">Family</option>
        </select>
      </label>
      <button disabled={busy} className="button primary">
        {busy ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
function EventForm({
  event,
  people,
  busy,
  save,
}: {
  event: LifeEvent | null;
  people: Person[];
  busy: boolean;
  save: (e: LifeEvent) => void;
}) {
  const [v, setV] = useState<LifeEvent>(
    event || {
      id: crypto.randomUUID(),
      personId: people[0]?.id || "",
      type: "other",
      description: "",
      sourceIds: [],
    },
  );
  return (
    <form
      className="editor-form"
      onSubmit={(e) => {
        e.preventDefault();
        save(v);
      }}
    >
      <PersonSelect
        people={people}
        value={v.personId}
        onChange={(id) => setV({ ...v, personId: id })}
      />
      <div className="field-grid">
        <label className="field">
          Milestone type
          <select
            value={v.type}
            onChange={(e) =>
              setV({ ...v, type: e.target.value as LifeEvent["type"] })
            }
          >
            {[
              "birth",
              "education",
              "migration",
              "career",
              "marriage",
              "military",
              "achievement",
              "other",
              "death",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="field">
          When?
          <input
            type="date"
            required
            value={v.date?.slice(0, 10) || ""}
            onInput={(e) => setV({ ...v, date: e.currentTarget.value })}
            onChange={(e) => setV({ ...v, date: e.target.value })}
          />
        </label>
      </div>
      <label className="field">
        What happened?
        <textarea
          required
          autoFocus
          rows={3}
          value={v.description}
          onChange={(e) => setV({ ...v, description: e.target.value })}
          placeholder="A new beginning, a big achievement, an ordinary wonderful day…"
        />
      </label>
      <label className="field">
        Where? <span className="optional">optional</span>
        <input
          value={v.place || ""}
          onChange={(e) => setV({ ...v, place: e.target.value })}
        />
      </label>
      <button className="button primary" disabled={busy || !people.length}>
        {busy ? "Saving…" : "Save milestone"}
      </button>
    </form>
  );
}
function Capture({
  archive,
  prompt,
  initialPerson,
}: {
  archive: FamilyArchive;
  prompt: string;
  initialPerson: string;
}) {
  const router = useRouter();
  const [personId, setPersonId] = useState(
    initialPerson || archive.people[0]?.id || "",
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [savedId, setSavedId] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(
    () => () => {
      if (recorder.current?.state === "recording") {
        recorder.current.onstop = null;
        recorder.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function record() {
    if (recording) {
      recorder.current?.stop();
      setRecording(false);
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error(
          "This browser cannot record audio. You can upload a recording instead.",
        );
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorder.current = rec;
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType });
        setFile(
          new File(
            [blob],
            `voice-memory.${rec.mimeType.includes("mp4") ? "mp4" : "webm"}`,
            { type: rec.mimeType },
          ),
        );
        setRecording(false);
      };
      rec.start(1000);
      setRecording(true);
      setSeconds(0);
      setMessage("");
    } catch (e) {
      setMessage(
        e instanceof Error
          ? e.message
          : "Please allow microphone access, or upload a recording.",
      );
    }
  }
  function chooseFile(next: File | null) {
    if (next && next.size > 25 * 1024 * 1024) {
      setMessage("Please choose a file smaller than 25 MB.");
      return;
    }
    setFile(next);
    setMessage("");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (recording) return;
    setBusy(true);
    setMessage("");
    const form = new FormData(e.currentTarget);
    form.set("personId", personId);
    if (file) form.set("file", file);
    try {
      const story = await saveMemory(form);
      setSavedId(story.id);
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not save memory.");
    } finally {
      setBusy(false);
    }
  }
  if (savedId)
    return (
      <div className="saved-state">
        <span className="saved-check">
          <Check size={35} />
        </span>
        <p className="eyebrow">ONE MORE STORY, KEPT FOREVER</p>
        <h2>
          A little piece of them.
          <br />A lasting part of your family.
        </h2>
        <p>Your memory and any attachment have been saved on this device.</p>
        <div className="form-actions">
          <Link
            className="button primary"
            href={`/archive/memories?storyId=${savedId}`}
          >
            See your memory <ArrowRight size={17} />
          </Link>
          <button
            className="button secondary"
            onClick={() => {
              setSavedId("");
              setFile(null);
            }}
          >
            Preserve another
          </button>
        </div>
      </div>
    );
  if (!archive.people.length)
    return (
      <Empty
        title="Every story belongs to someone."
        body="Add a family member first, so their memories have a place to call home."
        href="/archive/people"
        label="Add your first person"
      />
    );
  return (
    <div className="capture-layout">
      <form className="capture-form panel" onSubmit={submit}>
        {prompt && (
          <blockquote className="capture-prompt">
            <Quote size={20} />
            {prompt}
          </blockquote>
        )}
        <span className="eyebrow">01 / THE PERSON & THE MOMENT</span>
        <PersonSelect
          people={archive.people}
          value={personId}
          onChange={setPersonId}
          label="Whose story are we keeping?"
        />
        <label className="field">
          Give this memory a title
          <input
            name="title"
            required
            maxLength={500}
            placeholder="The summer we always talk about…"
          />
        </label>
        <label className="field">
          Tell the story{" "}
          <span className="optional">or add an attachment below</span>
          <textarea
            name="narrative"
            rows={7}
            maxLength={100000}
            placeholder={
              prompt
                ? `Ask: “${prompt}”\n\nKeep their answer here, in their own words…`
                : "Write it just as they told it. The little details, the laughter, the things only they would say…"
            }
          />
        </label>
        <span className="eyebrow capture-step">
          02 / KEEP A LITTLE MORE OF IT
        </span>
        <div className="capture-tools">
          <button
            type="button"
            onClick={record}
            disabled={busy}
            className={`capture-tool ${recording ? "is-recording" : ""}`}
          >
            {recording ? <Square size={22} /> : <Mic size={22} />}
            <strong>
              {recording
                ? `Stop · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
                : "Record their voice"}
            </strong>
            <span>
              {recording ? "Recording…" : "A voice you can return to"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={recording || busy}
            className="capture-tool"
          >
            <Upload size={22} />
            <strong>Bring a memory in</strong>
            <span>Photo, audio, video, or text · 25 MB</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            className="visually-hidden"
            accept="image/*,audio/*,video/*,.txt,.md,.csv,.pdf"
            onChange={(e) => chooseFile(e.target.files?.[0] || null)}
          />
        </div>
        {file && (
          <div className="upload-preview">
            <div>
              <FileText size={17} />
              <span>
                {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB
              </span>
              <button
                type="button"
                className="icon-button"
                aria-label="Remove attachment"
                onClick={() => setFile(null)}
              >
                <X size={17} />
              </button>
            </div>
            {file.type.startsWith("audio/") && <audio controls src={preview} />}{" "}
            {file.type.startsWith("image/") && (
              <img src={preview} alt="Your selected attachment" />
            )}
            {file.type.startsWith("video/") && <video controls src={preview} />}
          </div>
        )}
        <p className="tiny-muted">
          Photos, recordings, and PDFs are preserved as attachments. Add their
          description or transcript above for search; plain text files are
          indexed automatically.
        </p>
        <div className="field-grid">
          <label className="field">
            Topics <span className="optional">comma separated</span>
            <input name="tags" placeholder="childhood, home, traditions" />
          </label>
          <label className="field">
            Told by <span className="optional">optional</span>
            <input
              name="narratorName"
              placeholder={name(archive.people.find((p) => p.id === personId))}
            />
          </label>
        </div>
        <label className="field">
          Privacy label
          <select
            name="privacy"
            defaultValue={
              archive.settings.defaultStoryPrivacy === "private"
                ? "private"
                : "family"
            }
          >
            <option value="family">Family memory</option>
            <option value="private">Private memory</option>
          </select>
        </label>
        <p className="tiny-muted">
          <LockKeyhole size={12} />
          Labels help you organize. All memories are visible only to you on this
          device.
        </p>
        {message && <Status error>{message}</Status>}
        <button
          disabled={busy || recording}
          className="button primary capture-submit"
        >
          {busy ? <Loader2 size={17} className="spin" /> : <Check size={17} />}{" "}
          {busy ? "Preserving your memory…" : "Preserve this memory"}
        </button>
      </form>
      <aside className="capture-aside">
        <span className="eyebrow">THERE’S NO PERFECT WAY TO BEGIN</span>
        <h2>A memory doesn’t have to be a milestone.</h2>
        <p>
          The smell of their kitchen. Their first bicycle. A song they always
          hummed. The ordinary things become extraordinary with time.
        </p>
        <div className="prompt-stack">
          <h3>A little inspiration</h3>
          {[
            "What did Sundays look like growing up?",
            "Who taught you something you still carry?",
            "What’s a recipe that tastes like home?",
          ].map((q) => (
            <p key={q}>“{q}”</p>
          ))}
        </div>
        <span className="aside-signoff">
          <Heart size={16} />
          Let the conversation wander.
        </span>
      </aside>
    </div>
  );
}
function Timeline({
  archive,
  filter,
  setFilter,
  edit,
  remove,
}: {
  archive: FamilyArchive;
  filter: string;
  setFilter: (s: string) => void;
  edit: (e: LifeEvent) => void;
  remove: (id: string) => void;
}) {
  const inferred = synthesizeTimeline(archive, filter || undefined).events;
  const records = [
    ...archive.events
      .filter((e) => !filter || e.personId === filter)
      .map((e) => ({
        id: e.id,
        date: e.date || "",
        title: e.description,
        person: archive.people.find((p) => p.id === e.personId),
        place: e.place,
        label: e.type,
        event: e,
        inferred: false,
      })),
    ...archive.people
      .filter((p) => (!filter || p.id === filter) && p.birthDate)
      .map((p) => ({
        id: `birth-${p.id}`,
        date: p.birthDate!,
        title: `${name(p)} was born`,
        person: p,
        place: p.birthPlace,
        label: "birth",
        event: null,
        inferred: false,
      })),
    ...inferred.map((e) => ({
      id: e.id,
      date: e.normalizedDate || "",
      title: e.title,
      person: archive.people.find((p) => p.id === e.personId),
      place: e.place,
      label:
        e.confidence === "low" ? "Date captured" : "From a story · approximate",
      event: null,
      inferred: true,
    })),
  ].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  return (
    <>
      <div className="timeline-toolbar">
        <PersonSelect
          people={archive.people}
          value={filter}
          onChange={setFilter}
          all
          label="Follow a life"
        />
        <p className="tiny-muted">
          Milestones you add are exact. Dates found in story text are marked
          approximate.
        </p>
      </div>
      {records.length ? (
        <div className="family-timeline">
          {records.map((r) => (
            <article className="timeline-entry" key={r.id}>
              <div className="timeline-year">
                {r.date?.slice(0, 4) || "Undated"}
              </div>
              <span
                className={`timeline-dot ${r.inferred ? "inferred" : ""}`}
              />
              <div className="timeline-card">
                <div className="timeline-meta">
                  <span className="eyebrow">
                    {name(r.person)} · {r.label}
                  </span>
                  {r.event && (
                    <span>
                      <button
                        className="icon-button"
                        aria-label="Edit milestone"
                        onClick={() => edit(r.event!)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-button danger"
                        aria-label="Remove milestone"
                        onClick={() => remove(r.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </span>
                  )}
                </div>
                <h3>{r.title}</h3>
                <p className="muted">
                  {r.date ? date(r.date) : "Date unknown"}
                  {r.place ? ` · ${r.place}` : ""}
                </p>
                {r.person?.birthDate &&
                  r.date &&
                  !r.inferred &&
                  r.label !== "birth" && (
                    <span className="tag">
                      {ageAt(r.person.birthDate, r.date)}
                    </span>
                  )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="Every life has its turning points."
          body="Add a birthday to a person’s profile, preserve a dated story, or add your first milestone."
        />
      )}
    </>
  );
}
function ageAt(birth: string, at: string) {
  const b = new Date(birth),
    d = new Date(at);
  let age = d.getUTCFullYear() - b.getUTCFullYear();
  if (
    d.getUTCMonth() < b.getUTCMonth() ||
    (d.getUTCMonth() === b.getUTCMonth() && d.getUTCDate() < b.getUTCDate())
  )
    age--;
  return age >= 0 ? `Age ${age}` : "Before their birth";
}
function Settings({
  archive,
  backups,
  integrity,
  hash,
  mutate,
}: {
  archive: FamilyArchive;
  backups: BackupSnapshot[];
  integrity: boolean;
  hash: string;
  mutate: (
    entity: string,
    action: string,
    value?: unknown,
    id?: string,
  ) => Promise<boolean>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(archive.owner.displayName);
  const [incoming, setIncoming] = useState<FamilyArchive | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  async function importFile(file: File) {
    setMessage("");
    setIncoming(null);
    try {
      if (file.size > 100 * 1024 * 1024)
        throw new Error("Please choose an archive smaller than 100 MB.");
      const data = JSON.parse(await file.text());
      const check = validateArchive(data);
      if (!check.isValid) throw new Error(check.errors.slice(0, 3).join(" "));
      setIncoming(data);
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "This file is not a valid archive.",
      );
    }
  }
  async function restore(fileName: string) {
    if (
      !confirm(
        "Return to this version? A backup of your current archive will be saved first.",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await restoreBackup(fileName);
      router.refresh();
      setMessage("Your earlier archive has been restored.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not restore.");
    } finally {
      setBusy(false);
    }
  }
  async function commitImport() {
    if (
      !incoming ||
      !confirm(
        "Replace your archive with this file? Your current archive will be kept as a backup.",
      )
    )
      return;
    setBusy(true);
    try {
      await importArchive(incoming);
      setIncoming(null);
      router.refresh();
      setMessage("Archive imported successfully.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not import archive.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="settings-grid">
      <section className="panel">
        <span className="eyebrow">MAKE IT YOURS</span>
        <h2>Your family archive</h2>
        <form
          className="editor-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await mutate("settings", "save", { displayName: title }))
              setMessage("Archive name saved.");
          }}
        >
          <label className="field">
            Archive name
            <input
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <button className="button secondary" disabled={busy}>
            Save name
          </button>
        </form>
        <div className="integrity-block">
          <ShieldCheck size={24} />
          <div>
            <strong>
              {integrity
                ? "Your archive is verified"
                : "Integrity check failed"}
            </strong>
            <p>Checked with a SHA-256 fingerprint.</p>
          </div>
          <span className={`verified-dot ${integrity ? "" : "failed"}`} />
        </div>
        <details className="hash-details">
          <summary>View archive fingerprint</summary>
          <code>{hash}</code>
        </details>
      </section>
      <section className="panel">
        <span className="eyebrow">TAKE YOUR STORIES WITH YOU</span>
        <h2>A copy, for safekeeping.</h2>
        <p className="muted">
          Download an open JSON archive with your attachments included. CSV
          gives you a spreadsheet of your records.
        </p>
        <div className="export-actions">
          <button
            className="button primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setMessage("");
              try {
                downloadFile(
                  await exportJson(),
                  "know-your-parents-archive.json",
                );
              } catch (e) {
                setMessage(
                  e instanceof Error ? e.message : "Could not export archive.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <Download size={16} />
            {busy ? "Preparing…" : "Download full archive"}
          </button>
          <button
            className="button secondary"
            onClick={() =>
              downloadFile(
                exportCsv(archive),
                "know-your-parents-archive.csv",
                "text/csv;charset=utf-8",
              )
            }
          >
            <FileText size={16} />
            Export CSV
          </button>
        </div>
        <p className="tiny-muted">
          Keep a copy somewhere safe. Large media archives can take a moment to
          download.
        </p>
      </section>
      <section className="panel">
        <span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span>
        <h2>Bring an archive home.</h2>
        <p className="muted">
          Restore from an exported JSON file. You’ll review its contents before
          replacing anything.
        </p>
        <input
          type="file"
          accept=".json,application/json"
          className="visually-hidden"
          ref={fileRef}
          onChange={(e) => {
            if (e.target.files?.[0]) void importFile(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <button
          disabled={busy}
          className="button secondary"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={16} />
          Choose an archive
        </button>
        {incoming && (
          <div className="import-preview">
            <strong>{incoming.owner.displayName}</strong>
            <p>
              {incoming.people.length} people · {incoming.stories.length}{" "}
              memories · {incoming.media.length} attachments
            </p>
            <div className="form-actions">
              <button
                disabled={busy}
                className="button primary"
                onClick={commitImport}
              >
                {busy ? "Importing…" : "Replace with this archive"}
              </button>
              <button
                className="button secondary"
                onClick={() => setIncoming(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
      <section className="panel">
        <span className="eyebrow">A WAY BACK</span>
        <h2>
          Earlier versions <span className="count">{backups.length}</span>
        </h2>
        <p className="muted">
          Every change saves the previous archive. Your latest 100 versions are
          kept automatically.
        </p>
        {backups.length ? (
          <div className="backup-list">
            {backups.map((b) => (
              <div key={b.fileName}>
                <div>
                  <strong>
                    {new Date(b.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}{" "}
                    IST
                  </strong>
                  <small>{(b.sizeBytes / 1024).toFixed(1)} KB</small>
                </div>
                <button
                  className="text-button"
                  disabled={busy}
                  onClick={() => restore(b.fileName)}
                >
                  Restore <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="tiny-muted">
            Your first backup appears after your first change.
          </p>
        )}
      </section>
      <section className="panel privacy-panel">
        <LockKeyhole size={27} />
        <div>
          <h2>Private, and always yours.</h2>
          <p>
            Your records, recordings, and backups stay in this browser’s local
            database. Nothing is uploaded. Clearing browser data removes them,
            so keep a downloaded backup. Privacy labels organize stories; they
            do not share them.
          </p>
          <StorageStatus />
        </div>
      </section>
      {message && <Status>{message}</Status>}
    </div>
  );
}

function StorageStatus() {
  const [status, setStatus] = useState("");
  const [persisted, setPersisted] = useState(false);
  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted);
  }, []);
  return (
    <div className="storage-status">
      <p className="tiny-muted">
        {persisted
          ? "Persistent device storage is enabled."
          : "Download regular backups. Browser storage can be cleared by you or your browser."}
      </p>
      <button
        className="button secondary"
        onClick={async () => {
          if (!navigator.storage?.persist) {
            setStatus(
              "This browser does not support persistent storage requests. Keep a downloaded backup.",
            );
            return;
          }
          const granted = await navigator.storage.persist();
          setPersisted(granted);
          setStatus(
            granted
              ? "Device storage protection is enabled."
              : "Your browser did not enable storage protection. Your archive is still saved locally; keep a downloaded backup.",
          );
        }}
      >
        Protect device storage
      </button>
      {status && <Status>{status}</Status>}
    </div>
  );
}
