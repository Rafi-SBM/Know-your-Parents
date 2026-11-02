"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";

import { FamilyArchive, Person, Story } from "@/lib/archive-types";
import { CommitIngestionResult } from "@/lib/ingestion-types";
import { IngestionLab } from "@/components/ingestion-lab";
import { RetrievalLab } from "@/components/retrieval-lab";
import { AdvisorLab } from "@/components/advisor-lab";
import { TimelineLab } from "@/components/timeline-lab";
import { GraphLab } from "@/components/graph-lab";
import { EvalDashboard } from "@/components/eval-dashboard";

type ApiGetArchiveResponse = {
  archive: FamilyArchive;
  integrityCheckPassed: boolean;
  validation: {
    isValid: boolean;
    errors: string[];
  };
};

type DraftPerson = {
  givenName: string;
  familyName: string;
  preferredName: string;
  relationshipToYou: string;
  birthDate: string;
  deathDate: string;
  birthPlace: string;
  biography: string;
  isLiving: boolean;
};

type DraftStory = {
  personId: string;
  title: string;
  narrative: string;
  narratorName: string;
  tags: string;
  privacy: Story["privacy"];
};

type FeatureCard = {
  title: string;
  body: string;
  note: string;
};

type StackCard = {
  layer: string;
  tools: string;
  note: string;
};

type RoadmapCard = {
  phase: string;
  title: string;
  summary: string;
  outcome: string;
};

type MarketCard = {
  title: string;
  body: string;
  note: string;
};

const defaultPersonDraft: DraftPerson = {
  givenName: "",
  familyName: "",
  preferredName: "",
  relationshipToYou: "",
  birthDate: "",
  deathDate: "",
  birthPlace: "",
  biography: "",
  isLiving: true,
};

const defaultStoryDraft: DraftStory = {
  personId: "",
  title: "",
  narrative: "",
  narratorName: "",
  tags: "",
  privacy: "family",
};

const pipelineCards: FeatureCard[] = [
  {
    title: "1. Multimodal ingestion",
    body:
      "Turn interviews, old tapes, photos, and scans into normalized records instead of assuming users will enter clean text.",
    note: "OSS picks: faster-whisper, pyannote.audio, PaddleOCR or docTR",
  },
  {
    title: "2. Hybrid memory layer",
    body:
      "Store semantic chunks for retrieval and relationship edges for family reasoning so the app understands who is connected to whom.",
    note: "OSS picks: Chroma or pgvector plus Neo4j Community Edition",
  },
  {
    title: "3. Grounded advice agent",
    body:
      "Answer in a family-informed voice by forcing the model to cite retrieved memories and reject unsupported claims.",
    note: "OSS picks: LangGraph, Ollama, guardrail prompts, promptfoo",
  },
  {
    title: "4. Timeline and place synthesis",
    body:
      "Extract dates, locations, and event hints from messy narratives to auto-build a living timeline and map of life.",
    note: "OSS picks: Qwen 2.5, DuckDB, GeoJSON, Leaflet",
  },
];

const portfolioCards: FeatureCard[] = [
  {
    title: "Real AI pipelines, not only chat UI",
    body:
      "The project can demonstrate ingestion, extraction, chunking, retrieval, grounding, and evaluation as a full stack pipeline.",
    note: "Great signal for internships, fresher roles, and GenAI platform work.",
  },
  {
    title: "Durable systems thinking",
    body:
      "You already have schema validation, atomic writes, backups, and integrity hashes. That shows production instincts beyond prompting.",
    note: "This is a differentiator from hackathon-style demos.",
  },
  {
    title: "Graph plus vector reasoning",
    body:
      "Family archives are relationship-heavy, so this is a natural place to show GraphRAG instead of basic top-k embedding search.",
    note: "Recruiters see you understand retrieval tradeoffs, not just wrappers.",
  },
  {
    title: "Zero-cost local model discipline",
    body:
      "Using open models through Ollama keeps the entire experience vendor-independent and proves you can ship under constraints.",
    note: "The Rs 0 angle is useful in interviews because it forces architecture choices.",
  },
];

const stackCards: StackCard[] = [
  {
    layer: "Frontend shell",
    tools: "Next.js 16, React 19, TypeScript, CSS-first design system",
    note: "Portfolio-ready UI, local APIs, and an excellent place to host archive workflows.",
  },
  {
    layer: "Inference runtime",
    tools: "Ollama with Qwen 2.5 3B plus optional lightweight embedding models",
    note: "Better fit for an M1 8 GB laptop while keeping structured extraction and grounded answers fully local.",
  },
  {
    layer: "Speech and document ingestion",
    tools: "faster-whisper, pyannote.audio, PaddleOCR, docTR",
    note: "End-to-end multimodal data cleaning from family interviews and scanned material.",
  },
  {
    layer: "Retrieval and memory",
    tools: "Chroma or pgvector, Neo4j Community, SQLite or Postgres",
    note: "Hybrid memory supports both semantic recall and family relationship traversal.",
  },
  {
    layer: "Agents and evaluation",
    tools: "LangGraph, FastAPI, Arize Phoenix, promptfoo",
    note: "Useful for orchestration, tracing, regression checks, and hallucination control.",
  },
];

const marketCards: MarketCard[] = [
  {
    title: "Prompt-book apps feel warm but shallow",
    body:
      "Many memory products stop at weekly prompts and polished gift positioning. They feel kind, but they do not show much system depth.",
    note: "Our response: keep the warmth, but surface ingestion traces, provenance, and retrieval evidence in the UI.",
  },
  {
    title: "Genealogy platforms can become tool-heavy",
    body:
      "Family-tree products often expose a lot of research power, but the everyday storytelling flow can feel dense and administrative.",
    note: "Our response: keep one clear next action per screen and let structure support the story instead of dominating it.",
  },
  {
    title: "Senior-friendly capture is often visually flat",
    body:
      "Accessibility-first products usually get the capture ergonomics right, but they rarely feel premium enough to stand out in a frontend portfolio.",
    note: "Our response: large tap targets, voice-first flows, and a more cinematic editorial rhythm.",
  },
  {
    title: "AI memory tools often hide the real pipeline",
    body:
      "A lot of AI apps feel magical because they conceal the retrieval, safety, and evaluation details that actually matter.",
    note: "Our response: visible agent stages, citation cards, and an eval dashboard inside the product shell.",
  },
];

const roadmapCards: RoadmapCard[] = [
  {
    phase: "Phase 1",
    title: "Polished archive shell",
    summary:
      "Keep the existing archive, backups, import/export, and integrity validation as the durable system of record.",
    outcome: "You already have the foundation for long-lived family data.",
  },
  {
    phase: "Phase 2",
    title: "Local ingestion service",
    summary:
      "Add a small FastAPI service for transcription, OCR, structured extraction, and chunk generation from user uploads.",
    outcome: "This creates the first meaningful AI pipeline in the project.",
  },
  {
    phase: "Phase 3",
    title: "Hybrid retrieval engine",
    summary:
      "Persist embeddings and family relationship graphs so questions can use both semantic recall and graph traversal.",
    outcome: "Now the app becomes a true memory engine instead of a document store.",
  },
  {
    phase: "Phase 4",
    title: "Grounded family agent",
    summary:
      "Expose a parent voice assistant that only answers from retrieved memories, cites evidence, and refuses unsupported advice.",
    outcome: "This is the flagship demo recruiters will remember.",
  },
];

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function dedupe(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; details?: string };
    if (data.error && data.details) {
      return `${data.error} ${data.details}`;
    }

    return data.error ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

function formatDisplayDate(value?: string): string {
  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function getPersonLabel(person: Person): string {
  const preferred = person.preferredName?.trim();
  if (preferred) {
    return preferred;
  }

  return `${person.givenName} ${person.familyName}`.trim();
}

function getLifeSpan(person: Person): string {
  if (!person.birthDate && !person.deathDate) {
    return person.birthPlace?.trim() || "Dates still missing";
  }

  const birth = person.birthDate ? formatDisplayDate(person.birthDate) : "Unknown";
  const death = person.isLiving
    ? "Present"
    : person.deathDate
      ? formatDisplayDate(person.deathDate)
      : "Unknown";

  return `${birth} to ${death}`;
}

export function ArchiveApp() {
  const [archive, setArchive] = useState<FamilyArchive | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [integrityCheckPassed, setIntegrityCheckPassed] = useState(true);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const [personDraft, setPersonDraft] = useState<DraftPerson>(defaultPersonDraft);
  const [selectedParentIds, setSelectedParentIds] = useState<string[]>([]);
  const [storyDraft, setStoryDraft] = useState<DraftStory>(defaultStoryDraft);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const people = archive?.people ?? [];
  const stories = archive?.stories ?? [];

  const sortedPeople = [...people].sort((a, b) =>
    getPersonLabel(a).toLowerCase().localeCompare(getPersonLabel(b).toLowerCase())
  );

  const byPersonId = new Map(people.map((person) => [person.id, person]));
  const storiesWithPerson = [...stories]
    .map((story) => ({
      story,
      person: byPersonId.get(story.personId),
    }))
    .sort((a, b) => b.story.capturedAt.localeCompare(a.story.capturedAt));

  const ancestorCount = people.length;
  const memoryCount = stories.length;
  const livingCount = people.filter((person) => person.isLiving).length;
  const biographyCount = people.filter((person) => person.biography?.trim()).length;
  const peopleWithStories = people.filter((person) => person.storyIds.length > 0).length;
  const uniqueTagCount = new Set(
    stories.flatMap((story) => story.tags.map((tag) => tag.toLowerCase()))
  ).size;
  const profileCoverage =
    ancestorCount === 0
      ? 0
      : Math.round(
          (people.filter(
            (person) =>
              Boolean(person.birthDate) ||
              Boolean(person.birthPlace?.trim()) ||
              Boolean(person.biography?.trim())
          ).length /
            ancestorCount) *
            100
        );
  const storyCoverage =
    ancestorCount === 0 ? 0 : Math.round((peopleWithStories / ancestorCount) * 100);
  const archiveReadiness =
    ancestorCount === 0
      ? 0
      : Math.min(
          100,
          Math.round((profileCoverage + storyCoverage + Math.min(uniqueTagCount * 12, 100)) / 3)
        );

  useEffect(() => {
    void loadArchive();
  }, []);

  async function loadArchive() {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/archive", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
      }

      const data = (await response.json()) as ApiGetArchiveResponse;
      setArchive(data.archive);
      setIntegrityCheckPassed(data.integrityCheckPassed);
      setValidationErrors(data.validation.errors);
      setDirty(false);

      setStoryDraft((previous) => ({
        ...previous,
        personId: previous.personId || data.archive.people[0]?.id || "",
      }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load archive.");
    } finally {
      setLoading(false);
    }
  }

  function mutateArchive(mutator: (current: FamilyArchive) => FamilyArchive) {
    setArchive((current) => {
      if (!current) {
        return current;
      }

      return mutator(current);
    });
    setDirty(true);
  }

  function onToggleParent(parentId: string) {
    setSelectedParentIds((current) =>
      current.includes(parentId)
        ? current.filter((id) => id !== parentId)
        : [...current, parentId]
    );
  }

  function onSubmitPerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!archive) {
      return;
    }

    if (!personDraft.givenName.trim() || !personDraft.familyName.trim()) {
      setMessage("Given name and family name are required for each ancestor.");
      return;
    }

    const personId = createId("person");

    const newPerson: Person = {
      id: personId,
      givenName: personDraft.givenName.trim(),
      familyName: personDraft.familyName.trim(),
      preferredName: personDraft.preferredName.trim() || undefined,
      relationshipToYou: personDraft.relationshipToYou.trim() || undefined,
      gender: undefined,
      isLiving: personDraft.isLiving,
      consentToShare: true,
      birthDate: personDraft.birthDate || undefined,
      deathDate: personDraft.deathDate || undefined,
      birthPlace: personDraft.birthPlace.trim() || undefined,
      biography: personDraft.biography.trim() || undefined,
      photoUrl: undefined,
      notes: undefined,
      parentIds: dedupe(selectedParentIds),
      spouseIds: [],
      childIds: [],
      storyIds: [],
      eventIds: [],
    };

    mutateArchive((current) => {
      const updatedPeople = current.people.map((person) => {
        if (selectedParentIds.includes(person.id)) {
          return {
            ...person,
            childIds: dedupe([...person.childIds, personId]),
          };
        }

        return person;
      });

      return {
        ...current,
        people: [...updatedPeople, newPerson],
      };
    });

    setPersonDraft(defaultPersonDraft);
    setSelectedParentIds([]);
    setStoryDraft((previous) => ({
      ...previous,
      personId: previous.personId || personId,
    }));
    setMessage("Ancestor added. Save the archive to keep this record.");
  }

  function onSubmitStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!archive) {
      return;
    }

    if (!storyDraft.personId) {
      setMessage("Select who this memory belongs to.");
      return;
    }

    if (!storyDraft.title.trim() || !storyDraft.narrative.trim()) {
      setMessage("Story title and narrative are required.");
      return;
    }

    const storyId = createId("story");
    const newStory: Story = {
      id: storyId,
      personId: storyDraft.personId,
      title: storyDraft.title.trim(),
      narrative: storyDraft.narrative.trim(),
      narratorName: storyDraft.narratorName.trim() || undefined,
      capturedAt: new Date().toISOString(),
      tags: dedupe(
        storyDraft.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      ),
      privacy: storyDraft.privacy,
      mediaIds: [],
      sourceIds: [],
    };

    mutateArchive((current) => {
      const updatedPeople = current.people.map((person) => {
        if (person.id === storyDraft.personId) {
          return {
            ...person,
            storyIds: dedupe([...person.storyIds, storyId]),
          };
        }

        return person;
      });

      return {
        ...current,
        people: updatedPeople,
        stories: [...current.stories, newStory],
        tags: dedupe([...current.tags, ...newStory.tags]),
      };
    });

    setStoryDraft((previous) => ({
      ...defaultStoryDraft,
      personId: previous.personId,
      privacy: archive.settings.defaultStoryPrivacy,
    }));

    setMessage("Memory added. Save the archive to write it to durable storage.");
  }

  async function onSaveArchive() {
    if (!archive) {
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/archive", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(archive),
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
      }

      const data = (await response.json()) as {
        archive: FamilyArchive;
        validation: { errors: string[] };
      };

      setArchive(data.archive);
      setValidationErrors(data.validation.errors);
      setDirty(false);
      setMessage("Archive saved with backup and integrity hash.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to save archive.");
    } finally {
      setSaving(false);
    }
  }

  function onClickImport() {
    fileInputRef.current?.click();
  }

  async function onFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as FamilyArchive;

      const response = await fetch("/api/archive/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parsed),
      });

      if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
      }

      const data = (await response.json()) as {
        archive: FamilyArchive;
        validation: { errors: string[] };
      };

      setArchive(data.archive);
      setValidationErrors(data.validation.errors);
      setDirty(false);
      setMessage("Archive imported and saved successfully.");
      setStoryDraft((previous) => ({
        ...previous,
        personId: data.archive.people[0]?.id ?? "",
      }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed.");
    } finally {
      event.target.value = "";
    }
  }

  function onArchiveCommitted(result: CommitIngestionResult) {
    setArchive(result.archive);
    setValidationErrors(result.validation.errors);
    setDirty(false);
    setMessage("Ingestion committed. Archive, source citation, and media records were updated.");
  }

  const heroStats = [
    {
      label: "Archive readiness",
      value: `${archiveReadiness}%`,
      detail: "Signals how prepared the archive is for future retrieval and AI summarization.",
    },
    {
      label: "Profiles with memory",
      value: `${peopleWithStories}/${ancestorCount || 0}`,
      detail: "How many people already have at least one recorded story attached.",
    },
    {
      label: "Integrity status",
      value: integrityCheckPassed ? "Verified" : "Review",
      detail: "The local archive hash is checked on load to detect drift or corruption.",
    },
    {
      label: "Vocabulary richness",
      value: uniqueTagCount.toString(),
      detail: "Unique story tags help future retrieval routes, clustering, and topic recall.",
    },
  ];

  if (loading) {
    return (
      <div className="ky-shell">
        <a className="ky-skip" href="#archive-workspace">
          Skip to archive workspace
        </a>
        <div className="ky-grain" />
        <main className="ky-root">
          <section className="ky-card ky-loading-card">
            <p className="ky-badge">Preparing archive</p>
            <h1>Loading the legacy workspace.</h1>
            <p>
              Pulling the local archive, validating the schema, and checking the
              integrity hash before the interface opens.
            </p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="ky-shell">
      <a className="ky-skip" href="#archive-workspace">
        Skip to archive workspace
      </a>
      <div className="ky-grain" />

      <main id="main" className="ky-root">
        <header className="ky-hero">
          <div className="ky-hero-copy">
            <p className="ky-badge">Open-source AI legacy engine</p>
            <h1>Turn Know Your Parents into a flagship AI engineer portfolio project.</h1>
            <p className="ky-lead">
              The product should feel emotional and timeless, but the engineering
              story should feel sharp: local models, multimodal ingestion,
              GraphRAG-ready memory, grounded agents, and durable archival design.
            </p>
            <div className="ky-hero-actions">
              <a href="#architecture">See AI architecture</a>
              <a href="#archive-workspace">Open current workspace</a>
            </div>
          </div>

          <aside className="ky-card ky-hero-panel">
            <p className="ky-panel-label">Recruiter signal</p>
            <h2>Built to show more than CRUD.</h2>
            <ul className="ky-hero-list">
              <li>Multimodal ingestion from interviews, photos, and scans</li>
              <li>Retrieval architecture that mixes graph and vector memory</li>
              <li>Guarded family agent with citations and refusal behavior</li>
              <li>Local-first stack that keeps usage at Rs 0</li>
            </ul>
            <div className="ky-budget-strip">
              <span>Budget target</span>
              <strong>Rs 0 per month</strong>
            </div>
          </aside>
        </header>

        <section className="ky-overview-grid" aria-label="Project health">
          {heroStats.map((stat) => (
            <article key={stat.label} className="ky-stat-card">
              <p className="ky-stat-label">{stat.label}</p>
              <h2>{stat.value}</h2>
              <p>{stat.detail}</p>
            </article>
          ))}
        </section>

        <nav className="ky-jump-nav" aria-label="Section navigation">
          <a href="#architecture">AI pipeline</a>
          <a href="#market">UX direction</a>
          <a href="#stack">Open-source stack</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#archive-workspace">Archive workspace</a>
        </nav>

        <section id="architecture" className="ky-section">
          <div className="ky-section-head">
            <p className="ky-kicker">AI blueprint</p>
            <h2>A sharper architecture than a typical family journal app.</h2>
            <p>
              Keep the archive as the durable source of truth, then add AI
              services around it instead of hiding the system behind one chatbot.
            </p>
          </div>

          <div className="ky-pipeline-grid">
            {pipelineCards.map((card) => (
              <article key={card.title} className="ky-card ky-pipeline-card">
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <p className="ky-card-note">{card.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="ky-split-section">
          <article className="ky-card">
            <p className="ky-kicker">Portfolio edge</p>
            <h2>Why this becomes a strong fresher AI project.</h2>
            <div className="ky-feature-list">
              {portfolioCards.map((card) => (
                <article key={card.title} className="ky-feature-item">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                  <p className="ky-card-note">{card.note}</p>
                </article>
              ))}
            </div>
          </article>

          <article id="stack" className="ky-card">
            <p className="ky-kicker">Zero-cost stack</p>
            <h2>Every major layer can stay open source.</h2>
            <div className="ky-stack-list">
              {stackCards.map((card) => (
                <article key={card.layer} className="ky-stack-item">
                  <p className="ky-stack-layer">{card.layer}</p>
                  <h3>{card.tools}</h3>
                  <p>{card.note}</p>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section id="market" className="ky-section">
          <div className="ky-section-head">
            <p className="ky-kicker">Market-informed UI</p>
            <h2>Design the product to beat the category, not just to look modern.</h2>
            <p>
              The interface should feel more intentional than prompt-book memoir
              apps, lighter than genealogy dashboards, and more transparent than
              black-box AI demos.
            </p>
          </div>

          <div className="ky-pipeline-grid">
            {marketCards.map((card) => (
              <article key={card.title} className="ky-card ky-pipeline-card">
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <p className="ky-card-note">{card.note}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="roadmap" className="ky-section">
          <div className="ky-section-head">
            <p className="ky-kicker">Delivery plan</p>
            <h2>Build it in layers so the repo always looks intentional.</h2>
            <p>
              The current Next.js archive remains useful now, while each later
              phase adds a new AI engineering story for your resume.
            </p>
          </div>

          <div className="ky-roadmap-grid">
            {roadmapCards.map((card) => (
              <article key={card.phase} className="ky-card ky-roadmap-card">
                <p className="ky-roadmap-phase">{card.phase}</p>
                <h3>{card.title}</h3>
                <p>{card.summary}</p>
                <p className="ky-card-note">{card.outcome}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="archive-workspace" className="ky-section">
          <div className="ky-section-head">
            <p className="ky-kicker">Current MVP</p>
            <h2>The archive workspace is already a good shell for future AI services.</h2>
            <p>
              This part is working today: local data entry, relationship mapping,
              JSON import and export, backups, and integrity validation.
            </p>
          </div>

          <div className="ky-workspace-grid">
            <section className="ky-card ky-toolbar-card">
              <div className="ky-toolbar-copy">
                <h3>Archive controls</h3>
                <p>
                  Save after each interview session and export snapshots regularly.
                  The archive JSON stays open, portable, and easy to restore.
                </p>
              </div>
              <div className="ky-actions">
                <button onClick={onSaveArchive} disabled={saving || !archive}>
                  {saving ? "Saving..." : dirty ? "Save archive" : "Saved"}
                </button>
                <a href="/api/archive/export">Export JSON</a>
                <button onClick={onClickImport}>Import JSON</button>
                <button onClick={() => void loadArchive()}>Reload</button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={onFileSelected}
                  hidden
                />
              </div>
            </section>

            <section className="ky-card ky-status-card">
              <div className="ky-status-head">
                <h3>AI readiness snapshot</h3>
                <span className={integrityCheckPassed ? "ky-pill-good" : "ky-pill-warn"}>
                  {integrityCheckPassed ? "Integrity verified" : "Integrity needs review"}
                </span>
              </div>

              <div className="ky-progress-list">
                <div>
                  <div className="ky-progress-copy">
                    <span>Profile coverage</span>
                    <strong>{profileCoverage}%</strong>
                  </div>
                  <div className="ky-progress-track">
                    <span style={{ width: `${profileCoverage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="ky-progress-copy">
                    <span>Story coverage</span>
                    <strong>{storyCoverage}%</strong>
                  </div>
                  <div className="ky-progress-track">
                    <span style={{ width: `${storyCoverage}%` }} />
                  </div>
                </div>

                <div>
                  <div className="ky-progress-copy">
                    <span>Biographies captured</span>
                    <strong>{biographyCount}</strong>
                  </div>
                  <div className="ky-progress-track">
                    <span
                      style={{
                        width: ancestorCount
                          ? `${Math.round((biographyCount / ancestorCount) * 100)}%`
                          : "0%",
                      }}
                    />
                  </div>
                </div>
              </div>

              <p className="ky-status-note">
                The future AI layer will get better results as each person gains
                stories, tags, dates, and context-rich biography notes.
              </p>
            </section>
          </div>

          {message ? (
            <p className="ky-message" aria-live="polite">
              {message}
            </p>
          ) : null}

          {validationErrors.length > 0 ? (
            <section className="ky-card ky-errors">
              <h3>Validation warnings</h3>
              <ul>
                {validationErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <IngestionLab people={sortedPeople} onArchiveCommitted={onArchiveCommitted} />
          <GraphLab />
          <TimelineLab people={sortedPeople} />
          <RetrievalLab people={sortedPeople} />
          <AdvisorLab people={sortedPeople} />
          <EvalDashboard />

          <div className="ky-form-layout">
            <form className="ky-card ky-form-card" onSubmit={onSubmitPerson}>
              <h3>Add ancestor profile</h3>
              <p>
                Start with identity, family role, dates, and a short biography so
                the archive has enough structure for future retrieval.
              </p>

              <div className="ky-row">
                <label>
                  Given name
                  <input
                    value={personDraft.givenName}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        givenName: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
                <label>
                  Family name
                  <input
                    value={personDraft.familyName}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        familyName: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
              </div>

              <div className="ky-row">
                <label>
                  Preferred name
                  <input
                    value={personDraft.preferredName}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        preferredName: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Relationship to you
                  <input
                    value={personDraft.relationshipToYou}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        relationshipToYou: event.target.value,
                      }))
                    }
                    placeholder="Mother, grandfather, grandaunt..."
                  />
                </label>
              </div>

              <div className="ky-row">
                <label>
                  Birth date
                  <input
                    type="date"
                    value={personDraft.birthDate}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        birthDate: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Death date
                  <input
                    type="date"
                    value={personDraft.deathDate}
                    onChange={(event) =>
                      setPersonDraft((current) => ({
                        ...current,
                        deathDate: event.target.value,
                      }))
                    }
                    disabled={personDraft.isLiving}
                  />
                </label>
              </div>

              <label>
                Birth place
                <input
                  value={personDraft.birthPlace}
                  onChange={(event) =>
                    setPersonDraft((current) => ({
                      ...current,
                      birthPlace: event.target.value,
                    }))
                  }
                  placeholder="Village, city, or region"
                />
              </label>

              <label>
                Biography seed
                <textarea
                  value={personDraft.biography}
                  onChange={(event) =>
                    setPersonDraft((current) => ({
                      ...current,
                      biography: event.target.value,
                    }))
                  }
                  placeholder="A short grounding note for future memory search and summaries."
                />
              </label>

              <label className="ky-check">
                <input
                  type="checkbox"
                  checked={personDraft.isLiving}
                  onChange={(event) =>
                    setPersonDraft((current) => ({
                      ...current,
                      isLiving: event.target.checked,
                      deathDate: event.target.checked ? "" : current.deathDate,
                    }))
                  }
                />
                Person is living
              </label>

              <fieldset>
                <legend>Link known parents</legend>
                {sortedPeople.length === 0 ? (
                  <p className="ky-inline-empty">
                    Add the first person, then use this section to connect later profiles.
                  </p>
                ) : (
                  <div className="ky-chip-grid">
                    {sortedPeople.map((person) => (
                      <label key={person.id} className="ky-chip-check">
                        <input
                          type="checkbox"
                          checked={selectedParentIds.includes(person.id)}
                          onChange={() => onToggleParent(person.id)}
                        />
                        <span>{getPersonLabel(person)}</span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>

              <button type="submit">Add ancestor</button>
            </form>

            <form className="ky-card ky-form-card" onSubmit={onSubmitStory}>
              <h3>Add memory entry</h3>
              <p>
                Capture stories in natural language now, then evolve this form
                into an upload-driven ingestion pipeline later.
              </p>

              <label>
                Person
                <select
                  value={storyDraft.personId}
                  onChange={(event) =>
                    setStoryDraft((current) => ({
                      ...current,
                      personId: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Choose a person</option>
                  {sortedPeople.map((person) => (
                    <option key={person.id} value={person.id}>
                      {getPersonLabel(person)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Story title
                <input
                  value={storyDraft.title}
                  onChange={(event) =>
                    setStoryDraft((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder="How they met, the move to a new city, first job..."
                  required
                />
              </label>

              <label>
                Memory narrative
                <textarea
                  value={storyDraft.narrative}
                  onChange={(event) =>
                    setStoryDraft((current) => ({
                      ...current,
                      narrative: event.target.value,
                    }))
                  }
                  placeholder="Write the memory in full sentences. Rich detail helps future retrieval and summarization."
                  required
                />
              </label>

              <div className="ky-row">
                <label>
                  Narrator
                  <input
                    value={storyDraft.narratorName}
                    onChange={(event) =>
                      setStoryDraft((current) => ({
                        ...current,
                        narratorName: event.target.value,
                      }))
                    }
                    placeholder="Who told this story?"
                  />
                </label>

                <label>
                  Privacy
                  <select
                    value={storyDraft.privacy}
                    onChange={(event) =>
                      setStoryDraft((current) => ({
                        ...current,
                        privacy: event.target.value as Story["privacy"],
                      }))
                    }
                  >
                    <option value="private">Private</option>
                    <option value="family">Family</option>
                    <option value="public">Public</option>
                  </select>
                </label>
              </div>

              <label>
                Tags
                <input
                  value={storyDraft.tags}
                  onChange={(event) =>
                    setStoryDraft((current) => ({
                      ...current,
                      tags: event.target.value,
                    }))
                  }
                  placeholder="migration, school, marriage, resilience"
                />
              </label>

              <button type="submit">Add memory</button>
            </form>
          </div>

          <div className="ky-data-layout">
            <section className="ky-card">
              <div className="ky-list-head">
                <div>
                  <p className="ky-kicker">Family graph seed</p>
                  <h3>Profiles in the archive</h3>
                </div>
                <span className="ky-data-pill">{ancestorCount} people</span>
              </div>

              {sortedPeople.length === 0 ? (
                <p className="ky-empty">
                  No people yet. Add the first parent or grandparent profile to
                  start your durable family graph.
                </p>
              ) : (
                <div className="ky-list-grid">
                  {sortedPeople.map((person) => (
                    <article key={person.id} className="ky-list-card">
                      <div className="ky-list-top">
                        <div>
                          <h4>{getPersonLabel(person)}</h4>
                          <p>{person.relationshipToYou || "Family member"}</p>
                        </div>
                        <span className="ky-data-pill">
                          {person.isLiving ? "Living" : "Memorialized"}
                        </span>
                      </div>
                      <p>{person.biography || "Biography still missing."}</p>
                      <div className="ky-meta-row">
                        <span>{getLifeSpan(person)}</span>
                        <span>{person.storyIds.length} memories</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="ky-card">
              <div className="ky-list-head">
                <div>
                  <p className="ky-kicker">Memory feed</p>
                  <h3>Stories ready for future retrieval</h3>
                </div>
                <span className="ky-data-pill">{memoryCount} memories</span>
              </div>

              {storiesWithPerson.length === 0 ? (
                <p className="ky-empty">
                  No memories yet. Add a story and this feed will become the first
                  corpus for search, summarization, and grounded response generation.
                </p>
              ) : (
                <div className="ky-story-list">
                  {storiesWithPerson.map(({ story, person }) => (
                    <article key={story.id} className="ky-story-card">
                      <div className="ky-list-top">
                        <div>
                          <h4>{story.title}</h4>
                          <p>{person ? getPersonLabel(person) : "Unknown person"}</p>
                        </div>
                        <span className="ky-data-pill">{story.privacy}</span>
                      </div>
                      <p>{story.narrative}</p>
                      <div className="ky-meta-row">
                        <span>
                          Captured {formatDisplayDate(story.capturedAt)}
                          {story.narratorName ? ` by ${story.narratorName}` : ""}
                        </span>
                        <span>{story.tags.length ? story.tags.join(", ") : "No tags yet"}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="ky-note-band">
            <div>
              <p className="ky-kicker">Next implementation move</p>
              <h3>Turn the story form into an ingestion dropzone.</h3>
            </div>
            <p>
              The strongest next step is to accept audio and document uploads, run
              local transcription or OCR, and save extracted story chunks back into
              this archive schema.
            </p>
          </section>
        </section>

        <footer className="ky-footer">
          <p>Know Your Parents can be emotional on the surface and serious AI engineering underneath.</p>
          <p>
            Start with a beautiful Next.js shell, keep the system open and durable,
            then add the AI pipeline layer by layer.
          </p>
          <p className="ky-footer-meta">
            Current living profiles: {livingCount} | Story-rich profiles: {peopleWithStories}
          </p>
        </footer>
      </main>
    </div>
  );
}
