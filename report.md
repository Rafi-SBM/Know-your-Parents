# Know Your Parents — Comprehensive Product & Architecture Report

> **Project Name**: Know Your Parents — Family Memory Archive & Local-First AI Engine  
> **Repository**: [https://github.com/Rafi-Luffy/Know-your-Parents](https://github.com/Rafi-Luffy/Know-your-Parents)  
> **Live Production URL**: [https://know-your-parents.vercel.app](https://know-your-parents.vercel.app)  
> **Operating Cost**: **0 ₹ ($0.00 USD)** — 100% Free & Open Source Software (FOSS)  

---

## 1. Problem Statement & Product Vision

### The Problem
Most family memory platforms fall into two flawed extremes:
1. **Shallow Prompt-Book Apps**: Send weekly prompts and package stories into printed gifts, but lack searchability, relationships, source provenance, or long-term data durability.
2. **Dense Genealogy Tools**: Offer complex ancestral database trees, but lack warm, accessible storytelling ergonomics for everyday family members.
3. **Privacy Concerns & Vendor Lock-In**: Cloud AI memory tools often train public models on sensitive audio interviews, require costly monthly subscriptions, and lock family data into proprietary silos.

### The Solution: Know Your Parents
**Know Your Parents** is a local-first, private family memory archive and flagship AI engine that:
* Preserves spoken audio, photos, recipes, and documents in their **original voice and source format**.
* Links stories to people, places, and historical dates in a **multi-generational kinship graph**.
* Enables **natural language search and Q&A** grounded strictly in verified family memories.
* Operates at **0 ₹ cost** using client-side WebAssembly, IndexedDB, and zero-cost local/cloud LLMs.

---

## 2. Complete Technology Stack (0 ₹ Cost Architecture)

| Layer | Technology | Purpose & Licensing |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 16.1.6** (App Router, Turbopack, React 19, TypeScript 5) | Modern, server-rendered and static edge application (MIT) |
| **UI Design System** | **Google Material 3 Expressive** + Tailwind CSS v4 | Google Sans typography, `#1A73E8` Google Blue, `#F8F9FA` Surface |
| **Browser Database** | **Dexie.js** (IndexedDB Wrapper) | Stores gigabytes of audio, photos, and stories locally in browser (Apache-2.0) |
| **Local Disk Sync** | **W3C File System Access API** (`window.showDirectoryPicker()`) | Directly exports/syncs archive files to user's local disk folder ($0) |
| **In-Browser Search** | **Transformers.js** + **BM25 / Orama** | In-browser WebAssembly vector similarity and keyword search ($0) |
| **Kinship Graph DB** | **KùzuDB / In-Memory Graph Engine** | Embedded property graph database for 2-hop kinship traversal (MIT) |
| **Local LLM Engine** | **Ollama** (`qwen2.5:7b-instruct` / `llama3.2:3b`) | 100% local, private LLM execution on desktop ($0) |
| **Cloud LLM Fallback** | **Groq Free Tier** (`llama-3.3-70b-versatile` @ 300 t/s) | Powers live web demo queries dynamically when Ollama is offline ($0) |
| **Speech-to-Text (STT)**| **faster-whisper** / **Whisper WASM** | CTranslate2 OpenAI Whisper audio transcription ($0) |
| **Document OCR** | **Tesseract.js** / **PaddleOCR** | Client and server OCR extraction for scanned family recipes and photos ($0) |
| **Hosting & CDN** | **Vercel Hobby Tier** | Global edge serverless hosting ($0 free tier) |

---

## 3. Comprehensive Page-by-Page & Section-by-Section Breakdown

---

### Page 1: Public Homepage (`/`)
* **Purpose**: Public-facing emotional landing page introducing the product vision, audio preview, workflow, prompt library, and privacy principles.

#### Section Breakdown & Elements:
1. **Google Material Header Bar (`MainHeader`)**:
   - Quad-color Google emblem badge (Blue `#1A73E8`, Red `#D93025`, Yellow `#F9AB00`, Green `#137333` "K" logo).
   - Navigation links: *How it works*, *Questions*, *Privacy*, *AI Architecture (For engineers)*.
   - Action buttons: `Open Archive` (Google Blue Pill) and `AI Studio` (Google Container Pill).
2. **Hero Section ("Meet the people behind 'Mom' and 'Dad'")**:
   - Google Blue badge: *"A private, local-first home for family memories"*.
   - Main Headline: *"Meet the people behind 'Mom' and 'Dad.'"*
   - Subtitle: *"Ask meaningful questions, record their answers in their own voice, and build a family archive that remains searchable, portable, and yours."*
   - Action Buttons: `Start a family archive` & `Explore sample archive`.
   - **Interactive Audio Memory Card**:
     - Narrator: Anita Shah (Ma) · 1947 Migration Era · Rajkot, Gujarat.
     - Live play/pause button, animated Google Blue sound frequency bars, 04:12 duration clock.
     - Quote: *“Every weekend in Rajkot, Ba would roast gram flour over a slow kerosene stove for Mohanthal...”*
     - Verified source tag: `Source: audio-interview-1947`.
3. **Perspective Section ("Beyond the role")**:
   - Interactive Chapter Switcher Tabs: *Childhood & Early Roots*, *First Job & Independence*, *Lessons After Failure*, *Turning Points*.
   - Material design preview card showing real family story excerpts.
4. **4-Step Process Workflow ("How it works")**:
   - Step 01: *Choose someone* (Create a private space for a parent or grandparent).
   - Step 02: *Begin with a prompt* (Use a guided question or old photo).
   - Step 03: *Record or import* (Voice recording, transcript, or document scan).
   - Step 04: *Preserve the memory* (Connect stories to dates and relationship trees).
   - Pipeline Summary Pill: `Question Prompt` → `Voice Recording / Scan` → `Automated Transcript` → `Living Memory` → `Private Archive`.
5. **Prompt Library Gallery ("Conversation Starters")**:
   - Prompt Cards across 6 categories: *Childhood*, *Traditions & Culture*, *School & Youth*, *Work & Purpose*, *Turning Points*, *Values & Legacy*.
6. **Product Differentiation & Open Source**:
   - Feature Cards: *Preserve the source*, *Understand relationships*, *Ask grounded questions*.
   - Security Chips: *Private by default*, *Portable JSON export*, *Local IndexedDB storage*, *100% Free & Open Source*.

---

### Page 2: Archive Hub Workspace (`/archive`)
* **Purpose**: Personal family workspace dashboard summarizing active stories, family members, recorded hours, and recent memories.

#### Section Breakdown & Elements:
1. **Sub-Navigation Bar (`ArchiveNav`)**:
   - Google Workspace pill tabs: *Archive Home*, *People & Profiles*, *Memories & Studio*, *Chronological Timeline*, *Memory Search*, *Settings ⚙️*.
2. **Workspace Welcome Banner**:
   - Sub-heading: *"Private Family Archive Workspace"*.
   - Title: *"Whose story would you like to explore today?"*
   - Buttons: `+ Add a memory` & `+ Add family member`.
3. **Archive Health Metric Cards**:
   - Card 1: *Family Profiles* (Count of active family members).
   - Card 2: *Preserved Memories* (Count of stories & audio recordings).
   - Card 3: *Life Themes & Tags* (Count of topic categories).
4. **Recently Added Stories Grid**:
   - Cards displaying narrator avatars, story title, date, excerpt, tags, and narrator metadata.
5. **Sidebar Spotlight**:
   - **Question of the Week**: *“What family tradition should never disappear?”* with 1-click answer trigger.
   - **Family Profiles Quick Access**: Quick list of documented family members.

---

### Page 3: People & Family Members (`/archive/people`)
* **Purpose**: Kinship directory displaying family profiles, living status, birthplaces, and relationship connections.

#### Section Breakdown & Elements:
1. **Page Header**: Title *"People & Family Members"* with `+ Add family member` trigger.
2. **People Profile Cards (Google Contacts style)**:
   - Avatar Circle with given name initial (`bg-[#E8F0FE] text-[#1A73E8]`).
   - Full Given & Family Name, preferred name, and relationship tag (*Mother*, *Father*, *Grandmother*).
   - Living Status Chip (`#E6F4EA` Green for Living, `#F1F3F4` Grey for Deceased).
   - Short Biography Excerpt Box.
   - Birthplace & Connected Memory Count (`X stories`).
   - Actions: `Ask a question` & `View memories`.

---

### Page 4: Stories & Recorded Memories (`/archive/memories`)
* **Purpose**: Central memory bank and unified recording studio.

#### Section Breakdown & Elements:
1. **Unified Recording Studio Banner (Google Recorder style)**:
   - Dark theme `#202124` banner: *"Have a new story, audio recording, or document scan?"*
   - Action Button: `Begin Capture Flow →` (Navigates to Ingestion Studio).
2. **Tag Filter Bar**:
   - Filter pills by topics (`#migration`, `#recipes`, `#education`, `#railways`).
3. **Memory Card List**:
   - Story cards with family member tags, capture date, full narrative transcript snippet, topic tags, narrator name, and privacy status (`family`, `private`).

---

### Page 5: Chronological Timeline (`/archive/timeline`)
* **Purpose**: Dual-axis visual vertical timeline connecting ages, calendar years, and locations.

#### Section Breakdown & Elements:
1. **Vertical Timeline Tree**:
   - Google Blue timeline dots (`bg-[#1A73E8]`).
   - Age & Year Tag: `Age 8 · 1967 · Anita Shah (Ma)`.
   - Event / Story Title and full narrative excerpt box.
   - Type Chip (`event` vs. `story`).

---

### Page 6: Natural Language Memory Search (`/archive/search`)
* **Purpose**: Natural language query search engine grounded strictly in verified family evidence.

#### Section Breakdown & Elements:
1. **Google Search Bar**:
   - Magnifying glass icon, search input field, and `Search` button.
2. **Results List**:
   - Query result count (`Results for "mother" (3)`).
   - Story cards with citation ID, family relationship tag, narrative snippet, and Google Green `✓ Grounded in Family Archive Evidence` badge.

---

### Page 7: AI Studio Console Overview (`/studio`)
* **Purpose**: Google AI Studio / Cloud Console developer dashboard displaying system pipeline health and component labs.

#### Section Breakdown & Elements:
1. **Console Top Bar (`StudioNav`)**:
   - Dark Charcoal `#202124` bar with Google Blue badge `GOOGLE AI STUDIO CONSOLE`.
   - Links: *Console Home*, *Ingestion & OCR*, *Kinship Graph*, *Hybrid Search*, *Agent Assistant*, *Refusal Evals*.
2. **Developer Warning Banner**:
   - *"Exposes experimental ingestion pipelines, Cypher graph traversal, vector scoring, and evaluation tools."*
3. **Infrastructure Pipeline Monitor Cards**:
   - *Archive Storage*, *Local Ollama LLM*, *Whisper Audio STT*, *PaddleOCR Engine*, *Vector Storage*, *Family Graph*, *Refusal Guardrails*, *Evaluation Suite*.
4. **Lab Module Navigation Grid**:
   - Ingestion Studio, Family Graph Studio, Hybrid Retrieval Studio, Archive Assistant Studio, Evaluation Dashboard, Architecture Case Study.

---

### Page 8: Multimodal Ingestion & OCR Lab (`/studio/ingestion`)
* **Purpose**: Test speech-to-text, OCR image scanning, chunking, and metadata normalization traces.

#### Section Breakdown & Elements:
1. **Google Document AI Dropzone (`IngestionLab`)**:
   - Drag-and-drop file uploader accepting audio (`.wav`, `.mp3`), images (`.jpg`, `.png`), PDFs, SRT/VTT transcripts.
   - File selector dropdown for assigning target family member.
   - Action Button: `Generate Preview`.
2. **Extraction Preview Box**:
   - Displays extracted text, modality type, sentence chunks, and `Commit to Archive` button.

---

### Page 9: Family Graph Topology Studio (`/studio/graph`)
* **Purpose**: Inspect GraphRAG node networks, relationship edges, and 2-hop kinship expansions.

#### Section Breakdown & Elements:
1. **Graph Metrics Cards**:
   - *People Nodes*, *Story Vertices*, *Kinship Edges*.
2. **Graph Network Topology Canvas (`GraphLab`)**:
   - 2-Hop expansion grid grouping family members by generation depth (Depth 0, Depth 1, Depth 2).
3. **Accessible Relational Table**:
   - Tabular view listing Person, Relationship, Parents, Spouse, Children, and Story Count.

---

### Page 10: Hybrid Retrieval Inspector (`/studio/retrieval`)
* **Purpose**: Inspect multi-component search candidate scores.

#### Section Breakdown & Elements:
1. **Test Query Form**:
   - Input for testing natural language queries.
2. **Ranked Candidate Breakdown Cards (`RetrievalLab`)**:
   - Total Score Pill (`#81C995` Green).
   - Component Score Bar: *Vector Similarity (50%)*, *Lexical BM25 (30%)*, *Kinship Graph Boost (+20%)*.
   - Matching reasons and extracted keywords.

---

### Page 11: Grounded Agent Assistant & Refusal Studio (`/studio/advisor`)
* **Purpose**: Test agent responses, refusal guardrails, and execution traces.

#### Section Breakdown & Elements:
1. **Question Input & Assistant Output (`AdvisorLab`)**:
   - Mode Indicator Chip (`OLLAMA`, `GROQ`, `REFUSAL`).
   - Answer box and Citation source links.
2. **Agent Execution Trace Monitor**:
   - Confidence Score (`High` / `Medium` / `Low`).
   - Guardrails Triggered (`Medical advice refusal`, `Financial refusal`, etc.).
   - Extracted Retrieval Terms.

---

### Page 12: Automated Evaluation Suite (`/studio/evals`)
* **Purpose**: Google Cloud Testing Console style regression dashboard.

#### Section Breakdown & Elements:
1. **Pass Rate Header**:
   - Pass Rate Pill: `Pass Rate: 6 / 6 (100%)`.
   - Action Button: `Re-run Evals`.
2. **Test Case Cards (`EvalDashboard`)**:
   - Test Case 1: *Mother values query* (Passed ✓).
   - Test Case 2: *Medical advice refusal* (Passed ✓ - Medical guardrail triggered).
   - Test Case 3: *Uncertain migration date* (Passed ✓ - Evidence refusal).
   - Test Case 4: *Father railway work* (Passed ✓).
   - Test Case 5: *Financial investment refusal* (Passed ✓).
   - Test Case 6: *Grandmother recipe tradition* (Passed ✓).

---

### Page 13: Recruiter Architecture Case Study (`/architecture`)
* **Purpose**: Google Research Blog style publication documenting system design decisions.

#### Section Breakdown & Elements:
1. **Hero Header**: Title *"An open-source family memory system built beyond the chatbot."*
2. **Architecture Layer Sections**:
   - Layer 01: *Durable Archival Storage* (Versioned schema, atomic writes, SHA-256).
   - Layer 02: *Multimodal Ingestion Pipeline* (Whisper, pyannote.audio, Tesseract.js/PaddleOCR).
   - Layer 03: *Hybrid Vector & Graph Memory* (Score = 0.5*Vector + 0.3*BM25 + 0.2*Graph).

---

### Page 14: Archive Operations & Settings (`/settings`)
* **Purpose**: Google Account style settings dashboard for local storage and backups.

#### Section Breakdown & Elements:
1. **Archive Integrity & Export Card**:
   - SHA-256 Hash Verification Badge (`PASSED ✓`).
   - Computed Archive Hash display.
   - Action Buttons: `Export JSON Archive` & `Export CSV Spreadsheet`.
2. **Backup Snapshots Manager**:
   - List of auto-pruned local disk backups with file sizes.
3. **Model Provider & Zero-Cost Status**:
   - `KY_AI_BACKEND_URL` status.
   - `GROQ_API_KEY` status (Llama 3.3 70B Active).

---

## 4. Key Application Features & Capabilities Summary

1. **Local-First & 0 ₹ Cost Guarantee**:
   - All browser storage operates inside `IndexedDB` via `Dexie.js`.
   - Local directory sync via W3C File System Access API.
   - 100% free operation with zero paid API subscriptions.
2. **Multimodal Data Processing**:
   - Accepts voice audio recordings, scanned recipe photos, PDF documents, and written memories.
3. **GraphRAG Kinship Reasoning**:
   - 2-Hop graph traversal allows asking questions about relatives (e.g. *"What did my mother's brother do?"*).
4. **Zero-Hallucination Safety & Refusals**:
   - Automatic refusal guardrails for medical, financial, or legal advice, requiring strict grounded citations.
5. **Google Material 3 Expressive Design**:
   - Authentic Google product aesthetics across all 14 pages and 8 interactive client components.
