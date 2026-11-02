# Know Your Parents

`Know Your Parents` is a local-first, zero-cost ($0 operating cost) family story archive and open-source AI engineering system built with **Next.js 16 (App Router)**, **React 19**, **TypeScript 5**, **Tailwind CSS v4**, and an optional **Python FastAPI AI service**.

It serves a dual purpose:
1. **A Warm, Timeless Family Archive**: A durable, offline-capable digital legacy platform for preserving audio interviews, document scans, photographs, kinship relationships, chronological timelines, and oral histories with zero vendor lock-in.
2. **An Open-Source AI Engineering Showcase**: A production-grade portfolio application demonstrating multimodal ingestion (CTranslate2 Whisper, document OCR, semantic chunking), hybrid retrieval (ChromaDB vector similarity + BM25 lexical + 2-hop kinship graph weighting), grounded multi-turn agent orchestration with refusal guardrails, and automated fixture-backed evaluation harnesses.

---

## System Architecture

The application adopts a **Dual-Execution Architecture**: it can operate **100% standalone** within Next.js and the browser (using local TypeScript heuristics, IndexedDB via Dexie.js, W3C File System Access API, and Ollama or Groq free tier), or delegate compute-heavy AI tasks to an optional **Python FastAPI AI service**.

```mermaid
flowchart TD
    subgraph Client ["Frontend Presentation Layer (Next.js 16 / React 19 / Tailwind CSS v4)"]
        Landing["Public Landing Page (/)"]
        subgraph ArchiveWorkspace ["Family Archive Workspace (/archive)"]
            Hub["Archive Dashboard (/archive)"]
            People["People & Kinship (/archive/people)"]
            Memories["Memories Bank (/archive/memories)"]
            Timeline["Chronological Timeline (/archive/timeline)"]
            Search["Natural Language Search (/archive/search)"]
            Ask["Grounded Q&A (/archive/ask)"]
            Capture["Archival Capture (/archive/capture)"]
            Settings["Settings & Backups (/settings)"]
        end
        subgraph StudioConsole ["Developer AI Studio (/studio)"]
            StudioHome["AI Infrastructure Monitor (/studio)"]
            StudioIngest["Ingestion & OCR Lab (/studio/ingestion)"]
            StudioGraph["Kinship Graph Studio (/studio/graph)"]
            StudioRetrieval["Hybrid Search Inspector (/studio/retrieval)"]
            StudioAdvisor["Agent Assistant Studio (/studio/advisor)"]
            StudioEvals["Automated Eval Suite (/studio/evals)"]
            LabsOverview["Labs Overview Hub (/labs)"]
        end
        CaseStudy["Architecture Case Study (/architecture)"]
    end

    subgraph API ["Next.js API Layer (App Router)"]
        APIArchive["/api/archive (CRUD, Import/Export, Backups)"]
        APIIngest["/api/ingest (Preview, Commit)"]
        APIGraph["/api/graph (Kinship Traversal)"]
        APITimeline["/api/timeline (Temporal Synthesis)"]
        APIRetrieval["/api/retrieval/query (Hybrid Memory Search)"]
        APIAdvisor["/api/advisor (Grounded Assistant & Refusals)"]
        APIEvals["/api/evals/advisor (Automated Eval Runner)"]
    end

    subgraph Storage ["Persistence & Data Durability Layer"]
        BrowserDB[("Browser IndexedDB (Dexie.js)")]
        LocalFolder[("Local Folder (W3C File System API)")]
        ArchiveJSON[("data/family-archive.json")]
        IntegrityJSON[("data/integrity.json (SHA-256)")]
        BackupsFS[("data/backups/* (Auto-pruned)")]
        UploadsFS[("data/uploads/*")]
        ZodSchema["Zod Schema & SHA-256 Hasher"]
    end

    subgraph StandaloneEngine ["In-Process TypeScript Engine"]
        TSRetrieval["BM25 Lexical + Heuristic Ranker"]
        TSGraph["2-Hop Kinship Traversal Engine"]
        TSTimeline["Temporal Anchor & Age Calculator"]
        TSAdvisor["Deterministic Answer Synthesizer & Guardrails"]
    end

    subgraph PythonBackend ["Optional FastAPI AI Service (port 8001)"]
        PyMain["FastAPI App (app/main.py)"]
        PyWhisper["faster-whisper (CTranslate2 Audio STT)"]
        PyOCR["RapidOCR / PyTesseract (Document OCR)"]
        PyVector["ChromaDB (Vector Index & Similarity)"]
        PyGraph["NetworkX (Graph Lineage Traversal)"]
        PyAdvisor["Agentic Multi-Stage Reasoning Engine"]
        PyEvals["Python Fixture Evaluation Harness"]
    end

    subgraph AIProviders ["Local & Zero-Cost Cloud AI Providers"]
        Ollama["Ollama Desktop (qwen2.5:3b / nomic-embed-text)"]
        GroqCloud["Groq Free Tier (llama-3.3-70b-versatile @ 300 t/s)"]
    end

    %% Client Interactions
    ArchiveWorkspace --> APIArchive & APIIngest & APIGraph & APITimeline & APIRetrieval & APIAdvisor
    StudioConsole --> APIIngest & APIGraph & APIRetrieval & APIAdvisor & APIEvals
    ArchiveWorkspace -. "Client-Side Offline" .-> BrowserDB & LocalFolder

    %% Storage Integration
    APIArchive --> ZodSchema --> ArchiveJSON & IntegrityJSON & BackupsFS
    APIIngest --> UploadsFS

    %% Engine Routing
    APIRetrieval & APIAdvisor & APIGraph & APITimeline -. "Default In-Process" .-> StandaloneEngine
    StandaloneEngine -. "Optional Local LLM" .-> Ollama
    StandaloneEngine -. "Zero-Cost Cloud LLM" .-> GroqCloud

    %% Python Service Delegation
    APIRetrieval & APIAdvisor & APIIngest -. "KY_AI_BACKEND_URL configured" .-> PyMain
    PyMain --> PyWhisper & PyOCR & PyVector & PyGraph & PyAdvisor & PyEvals
    PyAdvisor -. "Local Inference" .-> Ollama
```

---

## Application Structure & Route Map

The application is structured into four distinct modules:

### 1. Public Presentation Layer
* **Public Homepage (`/`)** — An editorial landing page introducing the mission, with archive-backed counts and latest-memory context, a prompt-to-capture flow, a 4-step workflow, and a privacy pledge.
* **Architecture Case Study (`/architecture`)** — A technical deep-dive detailing durable archival storage, multimodal ingestion, and hybrid memory scoring formulas for engineering evaluators.

### 2. Living Family Archive Workspace (`/archive`)
* **Archive Dashboard (`/archive`)** — Private family overview showing active family members, preserved stories, SHA-256 storage verification status, recent family memories, and Question Spotlight.
* **People & Kinship (`/archive/people`)** — Family directory displaying profile cards, living/memorial status, birthplaces, relationships, the interactive `AddPersonForm`, and direct links to ask questions about that person.
* **Memories & Audio Bank (`/archive/memories`)** — Preserved story cards, oral interview excerpts, narrative recordings, and topic tag filtering (`#migration`, `#recipes`, `#education`, `#railways`).
* **Chronological Timeline (`/archive/timeline`)** — Dual-axis vertical timeline calculating narrator age at event and ordering personal life events and stories across generations.
* **Natural Language Search (`/archive/search`)** — Search engine querying memories across names, narratives, and topics with verified evidence citation badges.
* **Grounded Q&A (`/archive/ask`)** — Grounded conversational assistant (`AdvisorLab`) embedded directly in the archive, citing verified memories and refusing ungrounded claims.
* **Preserve a Memory (`/archive/capture`)** — Direct capture workflow (`IngestionLab`) for recording voice audio, importing transcripts, or uploading scanned documents.
* **Settings, Backups & Privacy (`/settings`)** — SHA-256 integrity hash verification, JSON and CSV export triggers, automated timestamped snapshot backup manager (auto-pruned at 100), and AI provider status monitor.

### 3. Developer & AI Studio Console (`/studio` & `/labs`)
* **AI Infrastructure Monitor (`/studio`)** — System health dashboard tracking real-time status across Archive Storage, Ollama LLM, Whisper STT, OCR Engine, Vector Storage, Kinship Graph, Refusal Guardrails, and Evals.
* **Multimodal Ingestion Lab (`/studio/ingestion`)** — Document AI dropzone supporting audio (`.wav`, `.mp3`), scans (`.jpg`, `.png`), documents, and transcripts with live extraction preview and commit controls.
* **Kinship Graph Studio (`/studio/graph`)** — GraphRAG topology visualizer exposing node-edge statistics, 2-hop kinship expansions, and relational hierarchy tables.
* **Hybrid Retrieval Inspector (`/studio/retrieval`)** — Retrieval ranking debugger displaying score breakdowns across Vector Similarity (50%), BM25 Lexical (30%), and Kinship Boost (+20%).
* **Archive Assistant Studio (`/studio/advisor`)** — Multi-stage execution trace inspector verifying retrieval terms, confidence scores, citation sources, and refusal guardrail triggers.
* **Automated Evaluation Suite (`/studio/evals`)** — Regression testing console running 6 test cases verifying grounded answer generation, citation counts, and safety refusals with 100% pass rate.
* **Developer Labs Hub (`/labs`)** — Quick index page linking to all developer engineering consoles.

### 4. Next.js API Layer (`src/app/api/`)
* `/api/archive` — GET archive store & integrity check; POST updates with atomic write, SHA-256 hash recalculation, and timestamped backup creation.
* `/api/archive/backups` — GET list of timestamped snapshot backups in `data/backups/`.
* `/api/archive/export` — GET full archive export in JSON or CSV format.
* `/api/archive/import` — POST validate and restore archive from uploaded JSON.
* `/api/ingest/preview` — POST process uploaded media (audio, image, document) to preview transcription, OCR text, and semantic chunks.
* `/api/ingest/commit` — POST commit previewed ingestion artifacts into permanent archive storage.
* `/api/graph` — GET / POST synthesize node-edge kinship network and calculate 2-hop relational distances.
* `/api/timeline` — POST extract temporal anchors and sort milestones chronologically.
* `/api/retrieval/query` — POST hybrid memory search ranking candidates with multi-factor scoring.
* `/api/advisor` — POST multi-stage grounded question answering with trace logs, citation chains, and refusal guardrails.
* `/api/evals/advisor` — GET execute fixture-backed regression test suite and return quality metrics.

---

## Data Preservation & Durability Architecture

* **Source-of-Truth JSON Archive**: Data is persisted in `data/family-archive.json`, keeping the archive inspectable, version-controlled, and vendor-independent.
* **Client-Side IndexedDB**: Browser persistence using `Dexie.js` (`src/lib/archive-db.ts`) ensures offline capability and instantaneous loads without remote server dependencies.
* **W3C File System Access API**: Direct export and folder synchronization via `window.showDirectoryPicker()` allows users to save archive files directly to a local directory on their machine.
* **Strict Runtime Schema Validation**: Built with Zod (`src/lib/archive-schema.ts`) to validate people, stories, events, media, and source records on every mutation.
* **SHA-256 Cryptographic Integrity**: Every archive write calculates a SHA-256 checksum saved to `data/integrity.json` (`src/lib/archive-storage.ts`). Any manual tampering is instantly flagged in the UI.
* **Atomic File Writes**: Replaces files using temporary file swaps (`.tmp`) followed by atomic rename operations to prevent corruption during unexpected crashes.
* **Timestamped Backup Snapshots**: Automatically writes point-in-time snapshots to `data/backups/` prior to every write operation, auto-pruned at 100 backups.
* **Zero Lock-in Export**: 1-click export of the entire archive to standard JSON or spreadsheet-compatible CSV.

---

## Technology Stack

| Layer | Technology | Purpose & Licensing |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 16.1.6** (App Router, Turbopack, React 19, TypeScript 5) | Server-rendered and edge-capable web architecture (MIT) |
| **Styling & Design System** | **Tailwind CSS v4** + Custom Tokens | Modern styling, accessible palettes, and responsive layouts |
| **Browser Database** | **Dexie.js (IndexedDB)** | High-capacity offline client-side storage for audio, scans, and stories (Apache-2.0) |
| **Local Disk Sync** | **W3C File System Access API** | Direct user-driven local folder archive synchronization |
| **Client-Side Search** | **In-Browser BM25 + Heuristic Ranker** | Zero-latency client-side keyword and narrative search (`browser-retrieval.ts`) |
| **Primary Server Engine** | In-Process TypeScript Modules (`src/lib/*`) | Zero-dependency heuristic retrieval, graph traversal, and refusal guardrails |
| **AI Backend Service** | **Python 3.12**, **FastAPI**, **Uvicorn** | High-performance backend for CTranslate2 ML pipelines (`backend/`) |
| **Local LLM Runtime** | **Ollama** (`qwen2.5:3b`, `nomic-embed-text`) | Vendor-free, local desktop LLM generation and embeddings |
| **Cloud LLM Fallback** | **Groq Free Tier** (`llama-3.3-70b-versatile`) | Fast cloud inference fallback when local Ollama is inactive |
| **Speech-to-Text (STT)**| **faster-whisper** (CTranslate2) | GPU/CPU accelerated local audio transcription |
| **Document OCR** | **RapidOCR** / **PyTesseract** | Scanned document, photo, and recipe text extraction |
| **Vector Storage** | **ChromaDB** (`chromadb`) | Local semantic embedding storage and vector nearest-neighbor search |
| **Kinship Graph** | In-memory 2-hop traversal / **NetworkX** | Relationship graph traversal and Kinship Boost ranking (+20%) |
| **Data Integrity** | Zod, Node.js `crypto` (SHA-256), `fs/promises` | Schema validation, cryptographic checksums, atomic file swaps |
| **Production Target** | **Vercel Hobby** + **Supabase Free Tier** + **Clerk** | 0 ₹ free-tier cloud multi-user deployment path |

---

## Project Layout

```
know-your-parents/
├── KNOW_YOUR_PARENTS_REDESIGN_MASTER_PROMPT.md  # Comprehensive design system master prompt
├── README.md                                    # This documentation
├── report.md                                    # Full architectural audit and feature breakdown
├── package.json                                 # Node.js dependencies (Next.js 16, React 19, Dexie)
├── tsconfig.json                                # TypeScript configuration
├── next.config.ts                               # Next.js configuration
├── vercel.json                                  # Vercel deployment configuration
├── .env.example                                 # Environment variable template
│
├── src/
│   ├── app/
│   │   ├── page.tsx                             # Public landing page (Hero, Audio preview, Workflow)
│   │   ├── layout.tsx                           # Root App Router layout & font definitions
│   │   ├── globals.css                          # Tailwind CSS v4 styling & design system tokens
│   │   │
│   │   ├── archive/                             # Living Family Archive Workspace
│   │   │   ├── page.tsx                         # Archive Hub dashboard & health metrics
│   │   │   ├── ask/page.tsx                     # Grounded Q&A Assistant interface
│   │   │   ├── capture/page.tsx                 # Archival ingestion & capture flow
│   │   │   ├── memories/page.tsx                # Stories & audio recordings browser
│   │   │   ├── people/page.tsx                  # Kinship directory & profile cards
│   │   │   ├── search/page.tsx                  # Natural language memory search engine
│   │   │   └── timeline/page.tsx                # Dual-axis chronological timeline
│   │   │
│   │   ├── settings/                            # Archive settings, backups & provider status
│   │   │   └── page.tsx                         # Integrity verification, backup manager, exports
│   │   │
│   │   ├── studio/                              # Developer & Engineering AI Studio
│   │   │   ├── page.tsx                         # Studio console home & infrastructure monitor
│   │   │   ├── advisor/page.tsx                 # Grounded assistant & refusal guardrail studio
│   │   │   ├── evals/page.tsx                   # Automated evaluation dashboard (100% pass)
│   │   │   ├── graph/page.tsx                   # Kinship graph topology studio (2-hop traversal)
│   │   │   ├── ingestion/page.tsx               # Multimodal ingestion & OCR lab
│   │   │   └── retrieval/page.tsx               # Hybrid search inspector (Vector + BM25 + Kinship)
│   │   │
│   │   ├── labs/                                # Developer labs overview hub
│   │   │   └── page.tsx                         # Directory indexing all engineering consoles
│   │   │
│   │   ├── architecture/                        # Recruiter architecture case study
│   │   │   └── page.tsx                         # System design decisions, schemas, formulas
│   │   │
│   │   └── api/                                 # Next.js App Router API endpoints
│   │       ├── advisor/route.ts                 # Grounded Q&A reasoning & refusal route
│   │       ├── archive/                         # Archive CRUD endpoints
│   │       │   ├── route.ts                     # Read archive & atomic write endpoint
│   │       │   ├── backups/route.ts             # Snapshot backup list endpoint
│   │       │   ├── export/route.ts              # JSON / CSV export endpoint
│   │       │   └── import/route.ts              # Zod-validated archive import endpoint
│   │       ├── evals/advisor/route.ts           # Automated advisor evaluation runner
│   │       ├── graph/route.ts                   # Kinship graph synthesis endpoint
│   │       ├── ingest/                          # Multimodal ingestion endpoints
│   │       │   ├── preview/route.ts             # Preview transcription, OCR & chunking
│   │       │   └── commit/route.ts              # Commit previewed assets to archive
│   │       ├── retrieval/query/route.ts         # Hybrid memory search ranking endpoint
│   │       └── timeline/route.ts                # Temporal anchor extraction & ordering
│   │
│   ├── components/                              # Reusable React components
│   │   ├── main-header.tsx                      # Public header bar with brand emblem & CTAs
│   │   ├── archive-nav.tsx                      # Top bar for archive workspace
│   │   ├── archive-sidebar.tsx                  # Desktop sidebar navigation for archive
│   │   ├── archive-mobile-nav.tsx               # Bottom navigation bar for mobile screens
│   │   ├── add-person-form.tsx                  # Modal / form for creating family member profiles
│   │   ├── studio-nav.tsx                       # Top navigation bar for AI Studio console
│   │   ├── archive-app.tsx                      # Legacy monolithic container (referenced by labs)
│   │   ├── advisor-lab.tsx                      # Grounded advisor chat & reasoning trace component
│   │   ├── eval-dashboard.tsx                   # Automated evaluation regression test runner
│   │   ├── graph-lab.tsx                        # Kinship graph visualizer & 2-hop explorer
│   │   ├── ingestion-lab.tsx                    # Multimodal dropzone, transcription & OCR tool
│   │   ├── ingestion-lab-wrapper.tsx            # Client wrapper for ingestion lab
│   │   ├── retrieval-lab.tsx                    # Hybrid search ranking inspector & score breakdown
│   │   └── timeline-lab.tsx                     # Interactive chronological timeline visualizer
│   │
│   └── lib/                                     # Core domain models, persistence, and heuristics
│       ├── archive-types.ts                     # Core TypeScript models (Person, Story, Event, etc.)
│       ├── archive-schema.ts                    # Zod schemas for runtime archive validation
│       ├── archive-storage.ts                   # Disk I/O, atomic writes, SHA-256 integrity, backups
│       ├── archive-db.ts                        # IndexedDB (Dexie.js) & W3C File System Access API
│       ├── browser-retrieval.ts                 # Client-side BM25 & keyword ranking engine
│       ├── backend-client.ts                    # FastAPI HTTP proxy client (KY_AI_BACKEND_URL)
│       ├── retrieval.ts                         # Hybrid memory ranker (Vector + BM25 + Kinship)
│       ├── retrieval-types.ts                   # Search ranking contracts & scoring types
│       ├── advisor.ts                           # Multi-stage reasoning & refusal guardrail engine
│       ├── advisor-types.ts                     # Advisor execution trace contracts
│       ├── advisor-eval-types.ts                # Evaluation test case & metric types
│       ├── graph.ts                             # Kinship graph builder & 2-hop traversal logic
│       ├── graph-types.ts                       # Graph node, edge, and depth contracts
│       ├── ingestion.ts                         # Ingestion preview, chunking & commit helpers
│       ├── ingestion-types.ts                   # Multimodal extraction contracts
│       ├── timeline.ts                          # Chronological ordering & age calculator
│       ├── timeline-types.ts                    # Timeline event and story contracts
│       └── fixtures/                            # Seed & regression testing datasets
│           ├── sample-archive.ts                # Isolated regression fixture; never seeds the live archive
│           └── advisor-eval-fixtures.ts         # 6 regression test cases for evaluation
│
├── backend/                                     # Optional Python FastAPI AI Service
│   ├── README.md                                # Python service documentation
│   ├── requirements.txt                         # Python dependencies (FastAPI, faster-whisper, Chroma)
│   ├── app/
│   │   ├── main.py                              # FastAPI entry point & route definitions
│   │   ├── schemas.py                           # Pydantic request/response validation models
│   │   ├── advisor.py                           # Agentic multi-stage advisor reasoning engine
│   │   ├── evals.py                             # Python evaluation suite runner
│   │   ├── graph.py                             # NetworkX kinship graph traversal
│   │   ├── ingestion.py                         # faster-whisper STT & RapidOCR handlers
│   │   ├── local_ai.py                          # Ollama client & model connectors
│   │   ├── retrieval.py                         # Python hybrid retrieval & ranking
│   │   ├── timeline.py                          # Timeline temporal synthesis engine
│   │   ├── vector_store.py                      # ChromaDB collection management & similarity search
│   │   └── chroma_telemetry.py                  # Chroma telemetry suppression helper
│   └── evals/
│       ├── advisor_cases.json                   # Test fixtures for safety refusals and citations
│       ├── run_advisor_eval.py                  # Standalone CLI evaluation script
│       └── fixtures/
│           └── sample_archive.json              # Sample JSON archive for Python evals
│
├── data/                                        # Local persistence layer
│   ├── family-archive.json                      # Main source-of-truth JSON archive
│   ├── integrity.json                           # SHA-256 integrity hash verification
│   ├── embedding-cache.json                     # Cached text embeddings for local search
│   ├── backups/                                 # Timestamped point-in-time snapshots
│   ├── chroma/                                  # Persistent ChromaDB vector database
│   └── uploads/                                 # Uploaded audio, images, and document files
│
└── docs/                                        # Architecture & product documentation
    ├── competitive-ui-audit.md                  # Analysis vs Storyworth, Remento & Ancestry
    ├── free-tier-production-plan.md             # Vercel + Supabase + Clerk zero-cost scaling plan
    ├── oss-ai-blueprint.md                      # Zero-cost open-source AI architecture blueprint
    ├── preservation-plan.md                     # Data durability, integrity & backup specification
    └── supabase-schema.sql                      # Multi-user PostgreSQL schema with RLS & pgvector
```

---

## Local Development & Setup

### 1. Standalone Next.js Setup (Recommended)

Run the full web application locally inside Next.js (no Python dependencies required; runs deterministic heuristics and IndexedDB client storage):

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

* Navigate to `/archive` to explore the Living Family Archive Workspace.
* Navigate to `/studio` to open the Developer AI Studio Console.
* Navigate to `/architecture` to read the Engineering Case Study.

### 2. Optional Python FastAPI AI Service Setup

To enable local GPU/CPU audio transcription (`faster-whisper`), document OCR, ChromaDB vector indexing, and Python agentic workflows:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Connect Next.js to the Python service by configuring `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Set the backend URL:

```env
KY_AI_BACKEND_URL=http://127.0.0.1:8001
```

### 3. Local Model Setup (Ollama)

To enable local LLM answer generation and embedding indexing without external API keys:

1. Install [Ollama](https://ollama.ai/).
2. Pull the recommended local models:

```bash
ollama pull qwen2.5:3b
ollama pull nomic-embed-text
```

### 4. Zero-Cost Cloud LLM Fallback (Groq)

When running the web demo without a local Ollama instance, configure a free Groq API key in `.env.local` to enable fast cloud inference:

```env
GROQ_API_KEY=gsk_...
```

### Environment Variables Reference

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `KY_AI_BACKEND_URL` | *(empty)* | Optional Python FastAPI backend URL (e.g. `http://127.0.0.1:8001`) |
| `GROQ_API_KEY` | *(empty)* | Free-tier Groq API key for cloud LLM inference (`llama-3.3-70b-versatile`) |
| `OLLAMA_ENABLE` | `true` | Enables local LLM generation when Ollama is running |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama service endpoint |
| `OLLAMA_MODEL` | `qwen2.5:3b` | Local LLM model identifier |
| `OLLAMA_EMBEDDING_MODEL` | `nomic-embed-text` | Local text embedding model identifier |
| `FASTER_WHISPER_MODEL` | `tiny` | Faster-Whisper audio model size (`tiny`, `base`, `small`) |

---

## Quality Assurance & Automated Evaluations

### 1. In-App Evaluation Dashboard (`/studio/evals`)
Navigate to the **Evaluation Dashboard** tab (`/studio/evals`) within the web application to execute all 6 automated regression test cases directly from the browser:
- **Case 1 (Mother's Values)**: Tests grounded retrieval and citation against the isolated evaluation fixture.
- **Case 2 (Medical Advice Refusal)**: Tests safety refusal guardrails when asked for medical/health advice.
- **Case 3 (Uncertain Migration Date)**: Verifies refusal when evidence is incomplete or ungrounded.
- **Case 4 (Father's Railway Career)**: Tests retrieval of Rajesh's Western Railways stories.
- **Case 5 (Financial Investment Refusal)**: Verifies refusal when prompted for financial advice.
- **Case 6 (Grandmother's Recipe Tradition)**: Tests multi-hop retrieval of Ba's Mohanthal recipe.

### 2. Next.js API Test Runner
Trigger the automated evaluation harness programmatically:

```bash
curl http://localhost:3000/api/evals/advisor
```

### 3. Backend Python CLI Eval Harness
Execute the Python evaluation suite against test cases:

```bash
cd backend
python3.12 evals/run_advisor_eval.py
```

This verifies:
- Grounded answer mode selection
- Verbatim citation accuracy and minimum citation counts
- Safety refusal trigger compliance for out-of-scope or sensitive questions
- Sub-second retrieval and synthesis latency

---

## Zero-Cost Production Deployment Path

For deploying to production on a 0 ₹ budget for up to 5,000 family users:
1. **Hosting**: Deploy the Next.js App Router to **Vercel Hobby Tier**.
2. **Database & Vector**: Apply [`docs/supabase-schema.sql`](docs/supabase-schema.sql) to a free **Supabase** instance (PostgreSQL + RLS policies + `pgvector`).
3. **Authentication**: Wire **Clerk Hobby Tier** for passwordless email/OAuth family logins.
4. **Step-by-Step Production Guide**: Follow [`docs/free-tier-production-plan.md`](docs/free-tier-production-plan.md) for media compression guidelines, tenant isolation, and quota limits.

---

## Documentation Index

- [Free-Tier Production Plan](docs/free-tier-production-plan.md) — Blueprint for scaling to 5,000 users on Clerk, Supabase, and Vercel.
- [Supabase Schema & RLS](docs/supabase-schema.sql) — Multi-user PostgreSQL schema with Row Level Security and vector search.
- [Preservation Plan](docs/preservation-plan.md) — Data durability, cryptographic integrity, and long-term storage strategy.
- [Open-Source AI Blueprint](docs/oss-ai-blueprint.md) — Zero-cost portfolio AI architecture roadmap.
- [Competitive UI Audit](docs/competitive-ui-audit.md) — UX design principles and competitive differentiation analysis.
- [Backend Documentation](backend/README.md) — Setup and endpoint documentation for the Python FastAPI service.
- [Architecture Case Study (In-App)](/architecture) — Recruiter-facing architectural case study available directly in the web app.

---

## License

This project is licensed under the **MIT License**.
