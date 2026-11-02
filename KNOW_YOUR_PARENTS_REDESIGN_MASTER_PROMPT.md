# Know Your Parents — Complete Product, UX, UI, Content & Feature Redesign Master Prompt

> **Purpose of this file**  
> Give this entire file to an AI coding agent/design agent working inside the existing **Know Your Parents** repository. The agent must treat this as the product redesign specification, inspect the current codebase first, preserve working functionality, and implement the redesign in place.
>
> **Current project**: Know Your Parents — Family Memory Archive & Local-First AI Engine  
> **Current repo**: `https://github.com/Rafi-Luffy/Know-your-Parents`  
> **Current production app**: `https://know-your-parents.vercel.app`  
> **Current stack described in the project report**: Next.js App Router, React, TypeScript, Tailwind CSS, Dexie/IndexedDB, local disk sync, in-browser search, kinship graph, Ollama/local LLM, optional cloud fallback, Whisper, OCR, Vercel.  
> **Core constraint**: keep the core experience local-first, private, portable, FOSS-friendly, and usable without a required paid subscription.

---

# 0. MASTER INSTRUCTION TO THE IMPLEMENTING AGENT

You are a **senior product designer, UX architect, design-systems designer, content designer, accessibility specialist, and staff-level Next.js frontend engineer**. Your task is to **rebuild the product experience of Know Your Parents without throwing away its working technical capabilities**.

Do not make a cosmetic reskin. Rework:

- product hierarchy;
- information architecture;
- navigation;
- page layouts;
- interaction patterns;
- component system;
- copy and microcopy;
- visual identity;
- archive workflows;
- capture flow;
- people/profile experience;
- memory browsing;
- timeline;
- natural-language search and archive Q&A;
- privacy communication;
- backup/export UX;
- developer/lab experience;
- responsive mobile behavior;
- empty/loading/error/offline states;
- accessibility;
- perceived performance;
- trust and provenance UX.

The finished app should feel like a **real consumer product for preserving family history**, not a Google UI recreation, generic AI dashboard, hackathon demo, or collection of disconnected technical showcases.

## 0.1 Before changing code

1. Inspect the repository structure and current route tree.
2. Identify reusable working components and data access functions.
3. Identify which described features are actually implemented versus mocked/demo-only.
4. Preserve current data schemas unless a migration is necessary.
5. Do not delete working archive, recording, search, graph, ingestion, export, or evaluation functionality just because the UI is being replaced.
6. If a route is renamed, add a redirect or compatibility route where practical.
7. Do not invent backend services, APIs, subscriptions, authentication systems, or cloud databases that are not present.
8. New features in this prompt are explicitly prioritized as **P0**, **P1**, or **P2**. Finish P0 before expanding scope.
9. Avoid hardcoded fake metrics in the real archive experience. Demo/sample mode may use clearly labeled sample data.
10. Keep the main archive usable if the AI layer is unavailable.

## 0.2 Product outcome

The redesign must communicate this idea within seconds:

> **Know Your Parents is a private living archive for the stories, voices, photographs, recipes, and context that only a family can preserve.**

AI is not the product.  
The **archive is the product**.  
AI helps organize and retrieve the archive.

---

# 1. REDESIGN THESIS

## 1.1 Move away from the current visual identity

The current product heavily borrows Google Material / Google Workspace / Google AI Studio visual language. Replace that with a distinct identity.

### New design concept

**“Archival Warmth × Quiet Intelligence”**

The visual experience should combine:

- the tactile warmth of a family album;
- the clarity of a modern research archive;
- the calmness of a reading app;
- the confidence of a privacy-first tool;
- restrained, invisible intelligence rather than flashy AI tropes.

### It should feel

- warm;
- personal;
- trustworthy;
- contemplative;
- durable;
- editorial;
- human;
- calm;
- respectful;
- contemporary.

### It should NOT feel

- like Google Search;
- like Google AI Studio;
- like a SaaS analytics dashboard;
- like a neon AI startup;
- like a genealogy database from the 2000s;
- like a social network;
- like a medical records app;
- like a scrapbook full of decorative clutter;
- like a generic Tailwind template.

---

# 2. PRODUCT POSITIONING

## 2.1 Primary positioning statement

**A living archive for the stories only your family can tell.**

## 2.2 Supporting statement

Record conversations, save photographs and documents, connect memories to people and places, and find them again years later—with the original source kept close.

## 2.3 Product principles

### Principle 1 — People before files

A memory should usually begin with a person, relationship, moment, or question—not a storage folder.

### Principle 2 — Preserve the source

Every story should retain provenance wherever possible:

- original audio;
- original image;
- original document;
- import filename;
- capture date;
- narrator/source person;
- transcript relationship;
- source identifier.

### Principle 3 — Human memory is uncertain

Do not force false precision. Support:

- exact dates;
- approximate years;
- decades;
- life stages;
- “before/after” relationships;
- unknown values.

### Principle 4 — AI must show its evidence

Archive Q&A must clearly distinguish:

- evidence found;
- interpretation;
- uncertainty;
- no evidence.

### Principle 5 — The archive survives without AI

Browsing people, viewing source media, reading transcripts, filtering memories, timeline navigation, export, and backup must remain useful without an LLM.

### Principle 6 — Local-first must be understandable

Do not make users understand IndexedDB, WASM, vector stores, or GraphRAG to trust the product. Translate the architecture into clear states such as:

- `Stored on this device`;
- `Backed up to your chosen folder`;
- `Processed locally`;
- `Cloud AI off`;
- `Cloud AI on for this request`.

### Principle 7 — No forced account mentality

If the architecture does not require login, do not visually imply that a cloud account is required.

### Principle 8 — Respect sensitive family history

Avoid gamification around death, trauma, estrangement, migration, finances, medical details, or personal conflict.

---

# 3. TARGET USERS & CORE JOBS

Design around these overlapping users.

## 3.1 The family archivist

Often the person initiating the archive.

Needs to:

- record parents/grandparents;
- import old media;
- keep materials organized;
- attach context;
- back everything up;
- retrieve stories later.

## 3.2 The storyteller

A parent, grandparent, aunt, uncle, sibling, or loved one being interviewed.

Needs:

- low-friction recording;
- readable prompts;
- minimal technical setup;
- confidence that their story is being preserved respectfully.

## 3.3 The future family member

Someone opening the archive years later.

Needs:

- context around unfamiliar names;
- relationships;
- chronology;
- source evidence;
- search;
- a way to hear the original voice.

## 3.4 The technical evaluator / recruiter / developer

Needs:

- architecture transparency;
- ingestion traces;
- retrieval scores;
- graph topology;
- evaluation results;
- implementation decisions.

This audience is important, but **must not dominate the family-facing product navigation**.

---

# 4. PRIMARY USER JOURNEYS

Prioritize these journeys in this order.

## Journey A — Capture a new memory

`Choose person → choose capture type → record/import/write → process → review → add context → save → see related archive context`

Target: the user should always know what happens next.

## Journey B — Revisit one person

`People → person profile → overview → memories / timeline / relationships → play original source → ask about this person`

## Journey C — Find a remembered detail

`Global search → search results → filters → source memory → exact supporting passage/media`

## Journey D — Ask the archive a question

`Ask → retrieve evidence → answer → citations → inspect source → follow-up`

## Journey E — Preserve a physical artifact

`Capture → photo/document → OCR preview → correct text → assign person/date/place → save original image + transcription`

## Journey F — Keep the archive safe

`Settings → archive status → choose backup folder → create backup → verify → export / restore`

---

# 5. NEW INFORMATION ARCHITECTURE

The current product separates the archive and engineering studio too prominently. Rebuild the route and navigation hierarchy around the family archive.

## 5.1 Public routes

```text
/
/privacy
/how-it-works
/prompts                optional public prompt library
/architecture           technical case study
```

## 5.2 Main archive routes

```text
/archive
/archive/people
/archive/people/[personId]
/archive/memories
/archive/memories/[memoryId]
/archive/capture
/archive/timeline
/archive/search
/archive/ask
/archive/collections     P1
/archive/settings
```

If existing URLs must be preserved, alias or redirect:

```text
/settings -> /archive/settings
/studio -> /labs
/studio/ingestion -> /labs/ingestion
/studio/graph -> /labs/graph
/studio/retrieval -> /labs/retrieval
/studio/advisor -> /labs/assistant
/studio/evals -> /labs/evals
```

## 5.3 Developer routes

```text
/labs
/labs/ingestion
/labs/graph
/labs/retrieval
/labs/assistant
/labs/evals
```

Labs are accessible from:

- a small `Developer tools` link in settings;
- `/architecture`;
- direct URLs.

Do not make Labs a primary family navigation item.

---

# 6. NAVIGATION MODEL

## 6.1 Public header

Desktop:

```text
[mark] Know Your Parents          How it works   Privacy   For builders      [Explore sample] [Open archive]
```

Rules:

- max-width: `1280px`;
- height: `72px`;
- no heavy border;
- subtle translucent warm surface on scroll;
- logo mark should be unique and monochrome/duotone, not Google quad-color;
- active public nav uses text/underline, not filled pills everywhere.

## 6.2 Archive desktop shell

Use a **persistent left rail** on desktop.

Width:

- expanded: `248px`;
- compact option: `80px` if useful;
- main content max-width varies by page.

Navigation:

```text
Know Your Parents

Home
People
Memories
Timeline
Search
Ask archive

----------------
+ Preserve a memory

----------------
Archive status
Settings
```

Use simple line icons. The active item may use a quiet tinted background.

Do not use a row of six Google-style pill tabs.

## 6.3 Archive top bar

Within the main content area:

Left:

- contextual breadcrumb or page name only when needed.

Right:

- global search trigger;
- backup/local status indicator;
- overflow/help;
- no fake user avatar if there is no account system.

## 6.4 Mobile navigation

Bottom navigation with five anchors:

```text
Home | People | + | Memories | Ask
```

The centered `+` opens the capture chooser.

Timeline, Search, Settings and other destinations live in the page menu / “More” sheet.

Do not simply shrink the desktop sidebar.

---

# 7. DESIGN SYSTEM — BRAND FOUNDATION

## 7.1 Brand personality

Use these words as a design filter:

- **warm** rather than cute;
- **editorial** rather than corporate;
- **quiet** rather than empty;
- **historical** rather than nostalgic cliché;
- **intelligent** rather than futuristic;
- **private** rather than secretive.

## 7.2 Logo direction

Do not copy Google brand shapes or colors.

Preferred concept:

- an abstract `K` / open book / conversation waveform / family branch mark;
- simple enough at `20px`;
- one-color by default;
- primary color Deep Pine;
- warm accent may appear only in larger brand lockups.

If generating a new logo is outside scope, use a typographic wordmark plus a simple neutral archive/book icon.

---

# 8. COLOR SYSTEM

Replace Google Blue as the dominant product color.

## 8.1 Light theme palette

### Core neutrals

| Token | Hex | Use |
|---|---:|---|
| `--bg` | `#FBF8F2` | Primary warm page background |
| `--surface` | `#FFFDF9` | Cards, sheets, dialogs |
| `--surface-subtle` | `#F3EEE6` | Secondary sections / selected rows |
| `--surface-strong` | `#E9E1D5` | Strong separators / media wells |
| `--ink` | `#1F2421` | Primary text |
| `--ink-muted` | `#6D726E` | Secondary text |
| `--border` | `#D8D2C8` | Default border |
| `--border-strong` | `#BDB5A9` | Inputs / strong divider |

### Brand colors

| Token | Hex | Use |
|---|---:|---|
| `--pine-700` | `#24423A` | Primary CTA, selected nav, key actions |
| `--pine-800` | `#19342D` | Hover / active |
| `--pine-100` | `#DCE9E3` | Soft primary tint |
| `--terracotta-700` | `#A84D32` | Emotional accent, recording emphasis |
| `--terracotta-100` | `#F3DDD4` | Soft accent background |
| `--amber-600` | `#C48A26` | Prompt/highlight accent; use dark text |
| `--amber-100` | `#F6E8C9` | Prompt cards / historical labels |
| `--sage-700` | `#52664E` | Secondary natural accent |
| `--sage-100` | `#E2E9DF` | Relationship/timeline surfaces |

### Semantic colors

| Token | Hex | Use |
|---|---:|---|
| `--success` | `#2E7D5B` | Saved, verified, backup healthy |
| `--success-bg` | `#DDEFE6` | Success surface |
| `--info` | `#356A7A` | Informational states |
| `--info-bg` | `#DDEBF0` | Info surface |
| `--warning` | `#8A6208` | Attention / incomplete metadata |
| `--warning-bg` | `#F6E9C8` | Warning surface |
| `--danger` | `#9B3E35` | Destructive/error |
| `--danger-bg` | `#F6DEDA` | Error surface |

## 8.2 Dark theme palette

Dark mode should feel like a quiet archive room, not a developer console.

| Token | Hex |
|---|---:|
| `--bg` | `#141916` |
| `--surface` | `#1B221E` |
| `--surface-subtle` | `#222B25` |
| `--surface-strong` | `#2B352E` |
| `--ink` | `#F4F1EA` |
| `--ink-muted` | `#B5BAB5` |
| `--border` | `#394239` |
| `--border-strong` | `#505B51` |
| `--pine` | `#A7D1C1` |
| `--terracotta` | `#E19A80` |
| `--amber` | `#E6B967` |
| `--sage` | `#A5B99F` |

## 8.3 CSS variable baseline

Implement semantic variables rather than scattering raw hex values.

```css
:root {
  --background: #FBF8F2;
  --surface: #FFFDF9;
  --surface-subtle: #F3EEE6;
  --foreground: #1F2421;
  --muted-foreground: #6D726E;
  --border: #D8D2C8;

  --primary: #24423A;
  --primary-hover: #19342D;
  --primary-soft: #DCE9E3;

  --accent: #A84D32;
  --accent-soft: #F3DDD4;
  --highlight: #C48A26;
  --highlight-soft: #F6E8C9;

  --success: #2E7D5B;
  --info: #356A7A;
  --warning: #8A6208;
  --danger: #9B3E35;
}
```

## 8.4 Color behavior rules

- Primary CTA: Deep Pine background + white text.
- Secondary CTA: transparent or surface + Pine border/text.
- Tertiary CTA: text-only.
- Terracotta is reserved for memory/capture/emotional emphasis.
- Amber is for prompts, dates, eras, and warm informational highlights—not main CTA text on white.
- Semantic green must not be the same visual language as normal tags.
- Never use color alone to express living/deceased, error/success, selected/unselected, or processing state.
- Avoid rainbow category systems.
- Tags should mostly use neutral/surface treatments.

---

# 9. TYPOGRAPHY

Use an editorial display face plus a highly readable UI sans.

## 9.1 Recommended pairing

- **Display / story quotes / marketing headings**: `Newsreader`, variable serif.
- **UI / labels / body / inputs**: `Inter`, variable sans.

Use `next/font` where appropriate.

Fallback:

```css
--font-display: "Newsreader", Georgia, serif;
--font-ui: "Inter", ui-sans-serif, system-ui, sans-serif;
```

## 9.2 Type scale

Desktop:

| Role | Size | Weight | Line height |
|---|---:|---:|---:|
| Hero | `clamp(3rem, 6vw, 5.6rem)` | 500 | 0.95–1.02 |
| Display | `48px` | 500 | 1.05 |
| H1 app | `36px` | 600 | 1.15 |
| H2 | `28px` | 600 | 1.2 |
| H3 | `21px` | 600 | 1.3 |
| Body large | `18px` | 400 | 1.65 |
| Body | `16px` | 400 | 1.6 |
| Small | `14px` | 450 | 1.45 |
| Caption | `12px` | 500 | 1.4 |

## 9.3 Typography rules

- Long transcripts max-width: `68–74ch`.
- Never render transcript text in tiny dashboard typography.
- Story quotations may use the serif; metadata remains sans.
- Avoid uppercase labels except very small utility labels.
- Avoid excessive bold text.
- Use tabular numerals for timers/durations.

---

# 10. SPACING, SHAPE, BORDER & ELEVATION

## 10.1 Spacing scale

Use an 8px-derived rhythm:

```text
4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128
```

## 10.2 Corner radii

- small controls: `10px`;
- inputs/buttons: `12px`;
- standard cards: `16px`;
- hero/media cards: `24px`;
- large sheets: `24–28px`;
- pills only for true tags/statuses, not every button.

## 10.3 Borders

Default cards should rely more on boundary/contrast than drop shadow.

- card border: `1px solid var(--border)`;
- active/focus border: Pine / focus ring;
- transcript/media well may use a stronger border.

## 10.4 Shadows

Use sparingly:

```text
sm: 0 1px 2px rgba(31,36,33,.05)
md: 0 8px 24px rgba(31,36,33,.08)
lg: 0 24px 60px rgba(31,36,33,.12)
```

No floating-card-on-everything aesthetic.

---

# 11. ICONOGRAPHY & MEDIA

## 11.1 Icons

Use one consistent open-source icon set already in the project or a lightweight set such as Lucide.

Rules:

- `18–20px` default;
- `1.75–2px` stroke;
- icons support labels, not replace them for unfamiliar actions;
- do not mix filled Google icons, emoji, and line icons.

## 11.2 Family photos

When real photos exist, they are the strongest visual element.

- preserve original aspect ratio where useful;
- do not aggressively crop historical documents;
- for profile portraits use `4:5` or square with user-controlled focal point;
- render scanned artifacts on a subtle paper/media well;
- show image filename/source details on memory detail, not necessarily every card.

## 11.3 Missing photos

Use restrained initials or a soft abstract silhouette. Do not imply gender or age through default illustrations.

---

# 12. MOTION & INTERACTION

Motion should communicate state, not decorate.

## 12.1 Motion values

- micro feedback: `120–180ms`;
- standard transition: `180–240ms`;
- page/panel entrance: `240–320ms`;
- easing: smooth ease-out;
- no large parallax;
- no continuously moving decorative gradients;
- respect `prefers-reduced-motion`.

## 12.2 Important motion moments

Use animation for:

- recording start/stop;
- waveform response;
- upload/processing progress;
- save confirmation;
- revealing an Ask answer once evidence is ready;
- opening citation/source drawer;
- timeline filter transitions.

---

# 13. CONTENT DESIGN SYSTEM

## 13.1 Voice

The product voice is:

- calm;
- plainspoken;
- emotionally aware without sentimentality;
- never salesy inside the archive;
- technically honest;
- specific;
- non-judgmental.

## 13.2 Preferred vocabulary

Use:

- `memory` rather than `record` for family-facing objects;
- `source` rather than `evidence object`;
- `person` / `family member` rather than always `parent`;
- `preserve` rather than `upload` when user intent is archival;
- `Ask your archive` rather than `AI chat`;
- `Processed on this device` rather than `WASM inference`;
- `Backup folder` rather than `File System Access API`.

Technical language is appropriate inside Labs and Architecture.

## 13.3 Avoid claims such as

- “zero hallucinations”;
- “perfect accuracy”;
- “100% private” when an optional cloud request can transmit data;
- “unlimited storage”;
- “forever safe”;
- fixed model speed claims in marketing;
- “military-grade” anything.

Prefer verifiable copy:

- `Answers include the memories they were based on.`
- `The archive can decline to answer when it cannot find enough evidence.`
- `Core archive data stays in your browser unless you choose an export, backup, or cloud-assisted action.`
- `You can export your archive in portable formats.`

## 13.4 Family-sensitive language

- Avoid putting `Deceased` as a bright badge on every profile card.
- Life dates belong in metadata if supplied.
- Relationships may be custom and nontraditional.
- Names, dates, birthplace, relationship, and living status should be optional when possible.
- Do not assume everyone has a mother/father pair.

---

# 14. GLOBAL COMPONENT LIBRARY

Build reusable primitives and product components. Do not duplicate styling page by page.

## 14.1 Core primitives

- `Button`
  - primary;
  - secondary;
  - tertiary;
  - danger;
  - icon;
  - loading.
- `IconButton`
- `Input`
- `Textarea`
- `Combobox`
- `Select`
- `Checkbox`
- `RadioGroup`
- `Switch`
- `Tabs`
- `Dialog`
- `Drawer`
- `Popover`
- `Tooltip`
- `Toast`
- `Progress`
- `Skeleton`
- `Tag`
- `StatusBadge`
- `Avatar`
- `EmptyState`
- `ErrorState`
- `OfflineNotice`

## 14.2 Product components

- `ArchiveShell`
- `ArchiveSidebar`
- `ArchiveMobileNav`
- `ArchiveStatusIndicator`
- `PersonCard`
- `PersonMiniCard`
- `RelationshipChip`
- `MemoryCard`
- `MemoryListRow`
- `MemorySourceBadge`
- `MediaPreview`
- `AudioPlayer`
- `Waveform`
- `TranscriptViewer`
- `TranscriptEditor`
- `CitationLink`
- `EvidenceDrawer`
- `PromptCard`
- `TimelineEvent`
- `EraMarker`
- `SearchBar`
- `SearchFilters`
- `AskComposer`
- `GroundedAnswer`
- `EvidenceCard`
- `CaptureChooser`
- `CaptureStepper`
- `ProcessingStatus`
- `BackupStatusCard`
- `ArchiveHealthCard`
- `RelationshipGraphMini`
- `CollectionCard` P1

## 14.3 Component rule

A card should exist because the content is a unit, not because dashboards usually have cards.

---

# 15. PUBLIC HOMEPAGE — COMPLETE REDESIGN

Route: `/`

## 15.1 Goal

The homepage should emotionally explain why the product exists, then prove that it is practical and trustworthy.

Do not lead with architecture diagrams, model names, embeddings, GraphRAG, or “AI Studio”.

## 15.2 Header

Left:

```text
[brand mark] Know Your Parents
```

Center/right links:

```text
How it works
Privacy
Questions
For builders
```

Actions:

```text
Explore sample
Open archive
```

On mobile, collapse links into a menu. Keep `Open archive` visible if space permits.

---

## 15.3 Hero section

### Eyebrow

`A private living archive for family memory`

### H1

**Keep the stories you don't want to lose.**

### Supporting paragraph

`Record a parent or grandparent, scan the recipe card, save the old photograph, or write down the story yourself. Know Your Parents keeps each memory connected to the people, places, dates, and original sources that give it meaning.`

### CTAs

Primary:

`Start your archive`

Secondary:

`Explore a sample family`

Tertiary text link:

`See how privacy works →`

### Trust line

```text
Local-first · Portable · Source-grounded · Core archive works without a paid subscription
```

### Hero visual

Do not show a generic app screenshot in a floating browser frame.

Use a composed “living memory” scene:

- one large audio/story card;
- one clipped family photo/document detail;
- a subtle relationship line to a person card;
- a date/place label;
- a visible `Original audio` source token.

Example card content:

```text
Anita Shah
Rajkot · late 1940s

“Every weekend, Ba would roast the gram flour slowly...”

[Play 04:12]
Original audio · Interview 03
```

If real sample data exists, use it consistently. Otherwise label all demo content as `Sample archive`.

---

## 15.4 Section — “A memory is more than a transcript”

Two-column editorial section.

### H2

**Keep the voice. Keep the context.**

### Body

`A transcript is useful, but the pause before a sentence, the handwriting on a recipe card, and the names hidden inside a story matter too. Know Your Parents keeps the original source beside the structured memory.`

### Visual

Stack:

```text
Original audio
Transcript
Person: Anita Shah
Place: Rajkot
Approx. date: 1947–1950
Themes: food, migration, home
Related people: Ba, Ramesh
```

---

## 15.5 Section — How it works

Heading:

**From conversation to living archive.**

Four steps, preferably as a continuous editorial flow rather than four identical SaaS cards.

### Step 1 — Choose a person

`Start with someone whose stories you want to preserve.`

### Step 2 — Ask or bring a source

`Use a question, an old photograph, a recipe, a letter, or a memory you already know.`

### Step 3 — Record, scan, or write

`Keep the original source while the archive creates a searchable transcript or text layer.`

### Step 4 — Add context

`Connect the memory to people, dates, places, relationships, and themes so it can be found again.`

Inline pipeline copy:

```text
Question → Source → Review → Context → Archive
```

Do not describe “automated transcript” as if it is infallible. Review is part of the flow.

---

## 15.6 Section — Person-centered archive preview

Heading:

**See a life, not a folder of files.**

Layout:

- left: person profile preview;
- center: timeline snippets;
- right/bottom: related memories;
- use one connected visual composition.

Example:

```text
Anita Shah
Mother · born in Gujarat
23 memories · 2h 18m recorded

1947  Family moved to Rajkot
1964  First job
1972  Wedding photograph
1988  “The year we opened the shop”
```

Actions inside preview:

`View memories`  
`Ask about Anita`

---

## 15.7 Section — Archive Q&A

Heading:

**Ask the archive. Inspect the answer.**

Prompt example:

`What did Ma say about leaving Rajkot?`

Answer example:

`She remembered the move less as a single departure and more as a series of temporary homes. In two interviews, she associated Rajkot with her grandmother’s kitchen and the first school she attended.`

Then show:

```text
Based on 2 memories
[Interview 03 · 02:18]
[School years · transcript ¶4]
```

Under the answer:

`If the archive cannot find enough support, it should say so instead of filling the gap.`

---

## 15.8 Section — Prompt library

Heading:

**You do not need to know what to ask.**

Subcopy:

`Start with one ordinary detail. The best stories often arrive after it.`

Prompt categories:

- Childhood;
- Home & place;
- Food & traditions;
- School & youth;
- Work & purpose;
- Love & friendship;
- Turning points;
- Mistakes & lessons;
- Values;
- Family lore;
- Objects & photographs;
- Legacy.

Example prompt cards:

```text
What did your childhood home sound like in the morning?

Who in the family made you laugh the most?

What food instantly takes you back to another time?

When did you first earn your own money?

Which family story gets told differently depending on who tells it?

What ordinary object from your childhood do you still remember clearly?
```

---

## 15.9 Section — Privacy

Background can switch to Deep Pine.

Heading:

**Your family archive should not need an audience.**

Body:

`The core archive is designed around local storage and portable files. You decide when to export, back up, or use an optional cloud-assisted feature.`

Three clear rows:

### Stored locally

`Your working archive lives in your browser on this device.`

### Backed up by you

`Choose a folder you control and keep portable archive copies.`

### AI with boundaries

`Use local models when available. If an optional cloud model is enabled, make that state visible before a request is sent.`

CTA:

`Read the privacy model →`

---

## 15.10 Section — For builders

Keep this compact.

Heading:

**Built beyond the chatbot.**

Body:

`The archive combines durable local storage, multimodal ingestion, lexical and semantic retrieval, kinship-aware graph context, grounded answers, and explicit refusal behavior.`

CTA:

`Read the architecture case study`

Secondary:

`Open developer labs`

Do not name five model vendors in marketing body copy.

---

## 15.11 Final CTA

Heading:

**Start with one voice.**

Body:

`You do not need a complete family tree. Preserve one story today and let the archive grow from there.`

Primary:

`Start your archive`

Secondary:

`Browse conversation starters`

---

## 15.12 Footer

Columns:

```text
Product
- How it works
- Prompts
- Privacy

Project
- Architecture
- Developer labs
- Source code

Archive
- Open archive
- Export & backup help
```

Footer note:

`Made for family memory, not public posting.`

---

# 16. FIRST-RUN / ONBOARDING EXPERIENCE — P0

Add a deliberate first-run flow if one does not exist.

## 16.1 Step 1 — Welcome

H1:

**Whose stories are you here to preserve?**

Body:

`Start small. You can add more people and relationships whenever you want.`

Actions:

- `Add first person`;
- `Explore sample archive`;
- `Import an existing archive` if supported.

## 16.2 Step 2 — Add first person

Fields:

- name;
- preferred name/nickname;
- relationship to you;
- photo optional;
- birth year/date optional;
- birthplace optional.

Keep advanced genealogy fields out of onboarding.

## 16.3 Step 3 — Choose how to begin

Large choices:

```text
Record a conversation
Add a photo or document
Write a memory
Use a conversation prompt
```

## 16.4 Step 4 — Local-first explanation

Short, clear state card:

```text
This archive begins on this device.
You can choose a backup folder in Settings at any time.
```

CTA:

`Enter archive`

Do not force users through AI configuration before they can add a memory.

---

# 17. ARCHIVE HOME — `/archive`

## 17.1 Goal

The home page should answer:

1. What should I do next?
2. What changed recently?
3. Who have I been preserving?
4. Is my archive safe?

Do not make metric cards the dominant first screen.

## 17.2 Header

Eyebrow:

`Your family archive`

H1 examples, time-sensitive only if local time is reliably known:

**What should we preserve next?**

or

**Continue the story.**

Subcopy:

`Pick up an unfinished memory, revisit someone, or begin with a new question.`

Primary CTA:

`+ Preserve a memory`

Secondary:

`Add a person`

## 17.3 “Continue where you left off”

Only show if relevant.

Examples:

- unfinished transcript review;
- imported photo missing a person;
- recording saved but metadata incomplete;
- uncommitted OCR preview.

Card copy:

```text
Finish “First railway job”
Transcript reviewed · place still missing
[Continue]
```

## 17.4 “Question worth asking”

One large prompt, not a tiny sidebar widget.

Example:

```text
Ask someone:
“What family tradition would you be sad to see disappear?”

[Record an answer] [Another question]
```

Allow target person selection.

## 17.5 Recent memories

Use a mixed media grid/list with 4–6 items.

Each memory card:

- thumbnail/waveform/source icon;
- title;
- narrator/person;
- approximate or exact date;
- source type;
- short excerpt;
- 0–2 subtle tags;
- duration if audio;
- overflow actions.

No paragraph-length card descriptions.

## 17.6 People to revisit

Horizontal person strip or compact grid.

Each:

- portrait;
- name;
- relationship;
- memory count;
- last memory date;
- one quiet action.

## 17.7 Archive pulse

Move metrics lower and make them meaningful.

Instead of three generic KPI cards, use one compact summary:

```text
Archive pulse
6 people · 42 memories · 3h 24m audio · 18 source files
```

If data quality allows:

```text
12 memories still need a date or person.
```

Do not gamify completion with an arbitrary 73% family score.

## 17.8 Backup status

Bottom or right-side compact card:

Healthy:

`Backed up today to Family Archive`

Needs setup:

`This archive has not been backed up yet.`

CTA:

`Choose backup folder`

---

# 18. PEOPLE INDEX — `/archive/people`

## 18.1 Header

H1:

**People**

Subcopy:

`The people connected to your memories.`

Actions:

`Add person`

Search field placeholder:

`Find a person`

## 18.2 View modes

Default: visual grid.

Optional compact list for large archives.

## 18.3 Person card redesign

Do not use Google Contacts styling.

Card composition:

1. photo/initial area;
2. name;
3. relationship;
4. lifespan or birth year only if available;
5. birthplace/primary place only if available;
6. memory count;
7. one recent memory title or theme;
8. menu.

Example:

```text
[portrait]
Anita Shah
Mother
Born 1940s · Gujarat
23 memories · 2h 18m audio

Latest: “The first shop in Ahmedabad”
```

Card actions:

- click card → profile;
- contextual menu: `Record a memory`, `Edit person`, `Archive/delete` depending data model.

Do not render `Living` as a bright green status badge unless that status is truly necessary to the current task.

## 18.4 Filters

If archives grow:

- relationship;
- generation;
- place;
- has memories / no memories.

Do not add filters until useful.

## 18.5 Empty state

Heading:

**Every archive begins with one person.**

Body:

`Add someone you want to remember in more detail. You can build relationships later.`

CTA:

`Add first person`

---

# 19. PERSON DETAIL — NEW P0 PAGE

Route: `/archive/people/[personId]`

This is one of the most important new experiences.

## 19.1 Header

Large profile composition, not a dashboard banner.

Include:

- portrait;
- full/preferred name;
- relationship;
- birth/life date only if supplied;
- key places;
- short biography;
- relationship path if useful.

Primary action:

`Record a memory`

Secondary:

`Ask about [First name]`

Tertiary:

`Add source`

## 19.2 Tabs

```text
Overview | Memories | Timeline | Relationships | Details
```

On mobile, allow horizontally scrolling tabs.

## 19.3 Overview

### Story introduction

A curated/edited short biography. Do not auto-generate permanent biography text without clear labeling and user review.

### Featured memories

3–5 meaningful recent/starred memories.

### Life thread

Compact timeline with key moments.

### Questions worth asking next

Use a prompt engine to suggest interview questions. Suggestions may be generated from gaps in the archive, but must not imply unverified facts.

Examples:

```text
What do you remember about your first home?
Who taught you to cook?
What was your first paid job like?
Which friendship changed you most?
```

### Themes

Examples:

`Migration · Railways · Food · Education · Faith · Business`

Keep this quiet and editable.

## 19.4 Memories tab

Filter to this person. Same underlying memory components as the archive-wide memories page.

## 19.5 Timeline tab

Show:

- life events;
- memory dates;
- family events;
- source artifacts.

## 19.6 Relationships tab

Show a small human-readable relationship graph plus a table/list.

Example:

```text
Parents
Spouse / partner
Siblings
Children
Other family connections
```

Support custom relationship labels.

## 19.7 Details tab

Editable structured fields.

Keep technical IDs in a developer/debug section, not normal UI.

---

# 20. MEMORIES INDEX — `/archive/memories`

## 20.1 Header

H1:

**Memories**

Subcopy:

`Every story, recording, photograph, document, and written note in your archive.`

Primary:

`Preserve a memory`

## 20.2 Search + filters

Search placeholder:

`Search titles, transcripts, people, places, or tags`

Filters:

- Person;
- Source type;
- Date / era;
- Place;
- Theme;
- Privacy if implemented;
- Has audio;
- Needs review.

Use a filter drawer on mobile.

## 20.3 View modes

- `Cards` default for mixed media;
- `List` for dense archives.

Remember preference locally.

## 20.4 Memory card

Header media area depending source:

- audio → waveform;
- photo → thumbnail;
- document → page preview;
- text → editorial quote preview.

Metadata:

```text
Title
Person / narrator
Date or era · Place
Source type · Duration/pages
```

Excerpt:

2–4 lines.

Footer:

- provenance source;
- 0–3 tags;
- optional privacy indicator.

## 20.5 Empty state

**Your archive is ready for its first memory.**

`Record a voice, add a photograph or document, or write down a story you already know.`

CTA:

`Preserve a memory`

---

# 21. MEMORY DETAIL — NEW P0 PAGE

Route: `/archive/memories/[memoryId]`

This page is essential to the “source-grounded archive” promise.

## 21.1 Page layout

Desktop:

```text
Main reading/source column:  minmax(0, 1fr)
Context rail:                300–340px
```

Max overall width: `1200–1280px`.

Mobile: single column; context becomes collapsible sections.

## 21.2 Header

Include:

- title;
- person/narrator;
- date/era;
- place;
- source type;
- edit button;
- overflow menu.

Avoid an oversized hero if the memory is mostly text.

## 21.3 Source first

If audio:

- persistent audio player;
- scrubber;
- waveform if available;
- playback speed;
- duration;
- optional transcript-follow highlight if implemented.

If image/document:

- original source preview;
- zoom;
- download/export source if supported;
- page navigation for PDFs.

## 21.4 Transcript / text

Heading:

`Transcript`

Display as readable article text.

Optional features:

- timestamps;
- speaker labels if available;
- search within transcript;
- edit/correct;
- jump audio to timestamp.

## 21.5 Context rail

Sections:

### People

Primary person plus related people.

### When

Exact/approximate date.

### Where

Place.

### Themes

Tags.

### Source

```text
Original audio
Captured 12 Jun 2026
Filename: interview-03.mp3
Source ID: ...
```

Technical hash may appear under `Integrity details`, collapsed by default.

### Related memories

2–4 items.

## 21.6 “Ask from this memory”

Offer a scoped question action:

`Ask about this memory`

The Ask view should carry this memory as a source scope.

---

# 22. CAPTURE / INGESTION FLOW — `/archive/capture`

This replaces the family-facing dependence on a developer-oriented ingestion lab.

Developer trace tools still live in `/labs/ingestion`.

## 22.1 Capture entry screen

H1:

**Preserve a memory**

Subcopy:

`Choose what you have. You can add the rest of the context after.`

Four large choices:

### Record a conversation

`Use this device's microphone.`

### Import audio

`Add an existing recording.`

### Add a photo or document

`Scan a photograph, recipe, letter, or PDF.`

### Write a memory

`Type a story, note, or remembered detail.`

P1:

### Add an existing transcript

SRT/VTT/TXT import if supported.

---

## 22.2 Person selection

Ask:

**Who is this memory mainly about or from?**

Allow:

- choose existing person;
- add person inline;
- `Not sure yet`.

For recordings, distinguish:

- narrator/speaker;
- subject person;

only if the current data model supports this distinction.

---

## 22.3 Recording screen

Keep this extremely focused.

Layout:

- person name and prompt at top;
- huge timer;
- live waveform;
- one prominent record/pause button;
- secondary `Add marker` if useful;
- finish action.

Suggested copy before microphone starts:

`Make sure everyone being recorded is comfortable with the recording.`

Do not make this legalistic unless the project has specific consent requirements.

Prompt card can be collapsed once recording begins.

## 22.4 Import screen

Dropzone supports current implemented formats.

Copy:

`Drop a recording here or choose a file.`

Show:

- filename;
- size;
- duration/type if known;
- processing mode (`On this device` / server/local backend if applicable).

## 22.5 Photo/document capture

Actions:

- `Choose image`;
- `Choose PDF`;
- camera capture on supported mobile devices if easy and reliable.

After selection show the original immediately. OCR runs as a secondary processing step.

Never hide the original behind extracted text.

## 22.6 Processing state

Instead of a generic spinner:

```text
Preparing source
Transcribing audio
Separating into readable passages
Looking for dates, people and places
Ready for review
```

Only show steps that actually occur.

If processing is local, say:

`Processed on this device`

If optional cloud processing is used, make it explicit before sending.

## 22.7 Review stage

For transcript/OCR:

Heading:

**Review the text**

Body:

`Automated transcription can mishear names, places, and older recordings. Correct anything you notice; the original source will stay attached.`

Features:

- editable transcript;
- timestamp preservation if available;
- confidence highlight only if actually supported;
- undo;
- reset to generated version.

## 22.8 Add context stage

Fields:

- Memory title;
- Person/narrator;
- Related people;
- Date;
- Approximate date toggle;
- Era/decade;
- Place;
- Themes/tags;
- Source name;
- Privacy scope if implemented;
- Notes.

Do not require every field.

Suggested title generation may be offered but should be editable.

## 22.9 Save confirmation

After save:

**Memory preserved.**

Show:

- person;
- title;
- source type;
- backup state.

Actions:

- `View memory`;
- `Preserve another`;
- `Ask a follow-up question`.

---

# 23. TIMELINE — `/archive/timeline`

## 23.1 Goal

Make chronology readable even when dates are imperfect.

## 23.2 Header

H1:

**Timeline**

Subcopy:

`See memories and family events in the order they happened—or approximately happened.`

## 23.3 Filters

- people;
- memory/event type;
- date range;
- place;
- theme.

## 23.4 Desktop layout

Prefer an editorial vertical timeline with sticky year/decade anchors.

Example:

```text
1940s
  1947?   Anita's family moved to Rajkot
          [memory excerpt]
          Approximate date · Audio interview

1950
          School photograph
          [image thumbnail]
```

Use `?`, `c. 1947`, `late 1940s`, or `date unknown` rather than silently pretending exactness.

## 23.5 Multi-person comparison — P1

Allow selecting 2–4 people and showing aligned life lanes.

Useful for questions such as:

- where generations overlapped;
- which family events happened at similar ages.

Keep it optional; do not overload default timeline.

---

# 24. SEARCH — `/archive/search`

Search is for **finding archive items**, not generating answers.

## 24.1 Header

H1:

**Search the archive**

Search placeholder:

`Try a person, place, phrase, year, recipe, job, or event`

## 24.2 Search suggestions before typing

```text
“Rajkot”
“first job”
“school”
“mohanthal”
“railway”
```

Use real archive-derived suggestions if possible.

## 24.3 Results

Group or filter by:

- memories;
- people;
- dates;
- places;
- source type.

Each result should show **why it matched** when possible:

```text
Matched transcript: “...railway workshop...”
Matched person: Mohan Shah
Matched theme: Work
```

Do not add a bright `Grounded in Family Archive Evidence` badge to every search result. Search results are by definition archive material.

## 24.4 Search mode transparency

If hybrid retrieval is used, family UI should not show score equations. A small info affordance may explain:

`Results combine text matching and semantic similarity.`

Detailed scores belong in `/labs/retrieval`.

---

# 25. ASK YOUR ARCHIVE — `/archive/ask`

Separate this from Search.

## 25.1 Goal

Let a user ask a natural-language question and understand exactly what supports the answer.

## 25.2 Header

H1:

**Ask your archive**

Subcopy:

`Ask about people, places, traditions, events, or themes. Answers are built from memories already in your archive.`

## 25.3 Composer

Large, calm input.

Placeholder:

`What did my mother say about her first job?`

Optional scope chips:

- All archive;
- Person;
- Memory;
- Date range.

Suggested questions should use neutral templates if archive facts are not known.

## 25.4 Answer layout

A good answer contains:

### Answer

Readable prose.

### Confidence language

Prefer:

- `Strong support`;
- `Some support`;
- `Limited support`;

only if confidence is meaningfully computed.

Otherwise omit scores.

### Sources

Numbered source cards:

```text
[1] “First railway job”
Mohan Shah · Audio · 06:42
Relevant passage: 01:18–02:03

[2] “Work after school”
Transcript · 1970s
Relevant passage highlighted
```

Clicking a source opens the memory at the relevant passage/timestamp.

## 25.5 No-evidence response

Use direct copy:

**I couldn't find enough in this archive to answer that reliably.**

Then:

`Try asking about a specific person, time, place, or memory.`

Offer relevant search results only if they exist.

Do not produce generic internet knowledge as a substitute unless the product explicitly has a separate web mode—which is not part of the core archive experience.

## 25.6 Safety/refusal response

For requests outside archive evidence or disallowed advisory areas:

- keep tone concise;
- explain boundary;
- point to source memories when relevant;
- do not bury refusal under technical guardrail jargon.

Technical guardrail trace remains visible in Labs.

## 25.7 Cloud model visibility

If a request will use cloud fallback:

Before first cloud-assisted request in a session or configuration change, show a clear state such as:

```text
Cloud-assisted answer
Relevant archive passages may be sent to the configured provider for this request.
[Use cloud] [Use local only]
```

Only do this if the implementation actually sends archive content off-device.

---

# 26. COLLECTIONS / CHAPTERS — P1

Route: `/archive/collections`

Collections let users turn raw memories into meaningful sets without modifying the original source.

Examples:

- `Recipes from Ba`;
- `Migration stories`;
- `First jobs`;
- `Our railway years`;
- `Family homes`;
- `Stories for the grandchildren`.

## 26.1 Collection page

Include:

- title;
- optional cover image;
- description;
- ordered memories;
- people represented;
- time span;
- export/print affordance if implemented later.

AI may **suggest** a collection but user must approve membership/order.

Do not silently auto-author “family history” as fact.

---

# 27. PROMPTS INSIDE THE ARCHIVE — P0/P1

Conversation starters should not exist only on the marketing homepage.

Accessible from:

- Home question card;
- Capture flow;
- Person page;
- optional `/archive/prompts` route if volume warrants.

## 27.1 Prompt categories and sample library

### Childhood

- What did your childhood home look like from the street?
- What was a normal school morning like?
- Which games did you play without adults organizing them?
- Who did you share a room with?
- What smell reminds you of childhood?

### Home & place

- Which place felt most like home to you?
- What changed most in the neighborhood while you lived there?
- Which journey did your family make often?
- What place in your hometown would you want me to see?

### Food & traditions

- Who cooked the dish everyone remembers?
- Which recipe was never written down?
- What did festivals look like when you were young?
- Which tradition changed after the family moved?

### School & youth

- Which teacher do you still remember?
- What did you get in trouble for?
- What did you want to become at sixteen?
- Which friendship shaped those years?

### Work & money

- What was the first money you earned?
- How did you find your first real job?
- What did a normal workday look like then?
- Which job taught you the most?

### Turning points

- When did life take a direction you did not expect?
- What decision felt risky at the time?
- Which failure changed how you thought?
- When did you realize you had become responsible for other people?

### Family lore

- Which story gets told at every family gathering?
- Which story do different relatives remember differently?
- Who in the family was considered unusual?
- What family rumor did you later learn was true or false?

### Values & legacy

- What became more important to you as you got older?
- Which belief have you changed your mind about?
- What do you hope the next generation understands about your life?
- What should our family never forget?

## 27.2 Prompt presentation rules

- one question per card;
- no giant walls of prompt cards;
- support `Another question`;
- save/favorite prompts if easy;
- allow `Record answer` from the prompt.

---

# 28. SETTINGS — `/archive/settings`

Reorganize settings around user concepts, not infrastructure variables.

## 28.1 Settings navigation

```text
Archive & backup
Privacy & AI
Capture & transcription
Appearance
Export & restore
Developer
```

Use a two-column settings layout on desktop, stacked on mobile.

---

## 28.2 Archive & backup

### Archive location/status

```text
Working archive
Stored on this device
```

### Backup folder

Show chosen folder name, last backup, size.

Actions:

- `Choose folder`;
- `Back up now`;
- `Open backup folder` if supported;
- `View snapshots`.

### Integrity

Move SHA-256 details into an expandable technical row:

`Verify archive integrity`

Result:

`No integrity issues found.`

Reveal hash only under `Technical details`.

---

## 28.3 Privacy & AI

Show a simple capability matrix:

```text
Local model             Available / unavailable
Cloud-assisted answers  Off / On
Cloud provider           [configured value]
```

For cloud mode:

- explain what is sent;
- allow off toggle;
- never expose `GROQ_API_KEY` itself;
- do not make environment-variable names primary UI labels.

Copy:

`When cloud-assisted answers are off, archive Q&A uses local processing only when a compatible local model is available.`

---

## 28.4 Capture & transcription

Settings may include:

- preferred transcription engine;
- language;
- local backend status;
- OCR preferences;
- keep original source toggle must default to yes / be non-removable if provenance is core.

Do not expose obscure model flags unless in Developer settings.

---

## 28.5 Appearance

- System / Light / Dark;
- text size option if feasible;
- reduce motion follows OS, optionally user override.

---

## 28.6 Export & restore

Actions:

- `Export full archive (JSON)`;
- `Export memory index (CSV)`;
- `Create portable backup` if supported;
- `Restore from backup` if supported.

Always explain the difference between full backup and CSV index.

---

## 28.7 Developer

Link to Labs and technical diagnostics.

No need to expose this to typical first-time users.

---

# 29. DEVELOPER LABS — `/labs`

Keep every valuable engineering feature, but give it a visual system suited to technical inspection.

## 29.1 Labs identity

Labs may use a darker, denser interface than the family archive, but still share the same brand tokens and typography.

Do not recreate Google AI Studio branding.

Header:

```text
Know Your Parents / Labs
Experimental archive tooling
```

Navigation:

```text
Overview
Ingestion
Graph
Retrieval
Assistant
Evals
Architecture
```

## 29.2 Labs home

System cards:

- Archive storage;
- Local LLM;
- Speech-to-text;
- OCR;
- Vector/semantic index;
- Lexical index;
- Family graph;
- Refusal/grounding evaluator.

State labels:

```text
Ready
Unavailable
Needs configuration
Running
Error
```

Show actual status only.

## 29.3 Ingestion lab

Retain:

- file dropzone;
- modality detection;
- extraction preview;
- chunks;
- normalization trace;
- commit action.

Add family-facing link:

`Open simple capture flow →`

## 29.4 Graph lab

Retain:

- node/edge counts;
- 2-hop traversal;
- topology view;
- accessible table.

Improve controls:

- choose root person;
- choose depth;
- filter node types;
- inspect edge provenance if available.

## 29.5 Retrieval lab

Retain detailed score components.

Show equation only here:

```text
Total = vector + lexical + graph boost
```

If current implementation uses fixed weights, display actual configured values rather than hardcoded marketing values.

Each candidate should show:

- total rank;
- vector score;
- BM25/lexical score;
- graph boost;
- matched terms;
- source memory;
- snippet.

## 29.6 Assistant/refusal lab

Show:

- question;
- answer;
- selected model/backend;
- retrieved context;
- citations;
- confidence/grounding signal;
- refusal reason;
- execution trace;
- latency if available.

Family-facing users should never see a scary trace log unless they explicitly enter Labs.

## 29.7 Evaluation suite

Move from six static-looking cards to a compact test runner.

Columns:

```text
Test
Expected behavior
Actual behavior
Grounded
Refusal
Latency
Result
```

Filters:

- passed;
- failed;
- grounding;
- refusal;
- retrieval.

Keep a detail drawer with evidence.

---

# 30. ARCHITECTURE CASE STUDY — `/architecture`

This page can remain recruiter/developer oriented, but should match the new brand.

## 30.1 Hero

Eyebrow:

`Architecture case study`

H1:

**A family memory system built around the archive, not the chatbot.**

Lead:

`Know Your Parents treats audio, photographs, documents, relationships, chronology, retrieval, and provenance as first-class parts of the system. The assistant sits on top of that archive instead of replacing it.`

## 30.2 Suggested section order

1. Product problem;
2. Design constraints;
3. Local-first storage;
4. Source-preserving ingestion;
5. Search and retrieval;
6. Kinship graph;
7. Grounded assistant;
8. Refusal behavior;
9. Backup and portability;
10. Evaluation;
11. Trade-offs;
12. Future work.

## 30.3 Architecture diagram

Use a clean branded diagram:

```text
Sources
Audio / Image / PDF / Text
        ↓
Ingestion
STT / OCR / metadata / chunking
        ↓
Archive layer
Original source + structured memory + people graph
        ↓
Retrieval
Lexical + semantic + kinship context
        ↓
Grounded answer
Answer + citations / refusal
```

Avoid vendor-logo soup.

## 30.4 Trade-offs section

Explicitly document:

- browser storage limits;
- local model hardware requirements;
- cloud fallback privacy implications;
- OCR/transcription errors;
- approximate dates;
- graph incompleteness;
- backup responsibility.

This makes the case study stronger and more credible.

---

# 31. PRIVACY PAGE — `/privacy`

Create a human-readable privacy explanation even if a legal privacy policy also exists.

## 31.1 H1

**Know where your memories go.**

## 31.2 Four questions

### Where is my archive stored?

Explain browser/local storage behavior in plain language.

### What happens when I choose a backup folder?

Explain local folder access and user control.

### What happens when I use AI?

Distinguish local vs cloud-assisted behavior.

### Can I take my archive with me?

Explain export formats and limitations.

## 31.3 Trust diagram

Use a simple three-zone diagram:

```text
On this device
  Archive database
  Local search
  Source files/cache

Your chosen folder
  Backups / exports

Optional external processing
  Only when enabled / required by configured provider
```

Do not claim encryption at rest unless implemented.

---

# 32. EMPTY STATES

Every empty state should provide context and a next action.

## Home, no people

**Start with one person.**

`Add someone whose stories you want to preserve.`

`[Add person]`

## People, no results

**No one matches that search.**

`Try a different name or clear the filters.`

## Memories, no memories

**No memories yet.**

`Record a voice, add a photograph, or write down a story.`

`[Preserve a memory]`

## Timeline, no dated content

**Your timeline needs a little context.**

`Add a year, decade, or life stage to a memory and it will appear here.`

## Search, no results

**Nothing in the archive matched that.**

`Try fewer words, a person's name, a place, or a broader time period.`

## Ask, no evidence

**I couldn't find enough in this archive to answer that reliably.**

`Search the archive or try a more specific question.`

## Backup not configured

**Your archive is only on this device right now.**

`Choose a folder you control to create local backup snapshots.`

`[Choose backup folder]`

---

# 33. LOADING, PROCESSING & ERROR STATES

## 33.1 Loading

Prefer skeletons for familiar list/card structures.

Use spinners only for small isolated actions.

## 33.2 Long-running processing

Show:

- what is happening;
- whether user can leave safely;
- whether processing is local or remote;
- retry/cancel when supported.

Example:

```text
Transcribing 18:42 of audio
7:13 processed
You can leave this screen; the source is already saved.
```

Only claim background persistence if it actually exists.

## 33.3 Error copy formula

1. what failed;
2. what is safe;
3. what the user can do.

Example:

**Transcription stopped before it finished.**

`Your original audio is still saved. Try again or keep the memory without a transcript.`

Actions:

`Try transcription again`  
`Keep original only`

## 33.4 Offline

If internet is unavailable and local archive still works:

Compact notice:

`Offline — your local archive is still available.`

Disable only features that truly require connectivity.

---

# 34. RESPONSIVE DESIGN

## 34.1 Breakpoints

Use existing Tailwind breakpoints or equivalent, with intent roughly:

```text
< 640px    phone
640–899    large phone / small tablet
900–1199   tablet / small laptop
>= 1200    desktop
```

## 34.2 Mobile principles

- one primary action per screen;
- bottom navigation;
- drawers for filters/context;
- min touch target around `44px`;
- transcript font never below `16px`;
- recording controls thumb-friendly;
- avoid hover-only affordances;
- sticky bottom save/continue bar in multi-step capture forms;
- full-screen or near-full-screen capture flow.

## 34.3 Tablet

Allow:

- compact rail;
- two-column memory layouts;
- person grid of 2–3 columns;
- context drawer rather than fixed rail when space is tight.

## 34.4 Desktop

Use horizontal space for:

- context panels;
- media + transcript;
- filter sidebars only where they improve scanning;
- not simply to stretch text lines.

---

# 35. ACCESSIBILITY REQUIREMENTS — P0

Target WCAG AA behavior.

## 35.1 Required

- semantic heading order;
- keyboard-accessible navigation;
- visible focus rings;
- skip-to-content link;
- labels associated with all inputs;
- dialogs with focus trapping/restoration;
- no color-only state communication;
- audio controls keyboard accessible;
- transcripts available for audio whenever generated;
- alt text for meaningful images;
- decorative images ignored by assistive tech;
- minimum contrast appropriate for normal text and controls;
- 44px-ish interactive touch targets on mobile;
- `aria-live` for recording/processing state when useful;
- reduced motion;
- route/page title updates;
- no inaccessible canvas-only graph without table alternative.

## 35.2 Graph accessibility

The graph visualization is supplemental.

Always keep a relational list/table that communicates:

- person;
- relationship;
- parent(s);
- spouse/partner;
- children;
- connected memory count.

---

# 36. LOCAL-FIRST & TRUST UX

The technical architecture is a product differentiator only if users can understand it.

## 36.1 Archive status indicator

Use one small global indicator:

Healthy example:

`● Local archive · backed up today`

Not backed up:

`○ Local archive · backup not set`

Cloud model active:

Do not overload the same indicator. AI mode belongs in Ask/settings.

## 36.2 Backup behavior

When a backup completes:

Toast:

`Backup saved to Family Archive.`

If integrity verification runs:

`Backup verified.`

## 36.3 Device-change warning

If local-only architecture means another browser/device will not automatically see the archive, explain this during onboarding/settings:

`This archive does not automatically sync to another device. Use a backup/export to move it.`

Only show if true.

---

# 37. FEATURE PRIORITIES

## P0 — Must be part of the redesign

1. Distinct visual identity and design tokens.
2. New public homepage.
3. New archive shell and navigation.
4. Archive Home redesigned around continuation/action.
5. People grid redesigned.
6. New Person Detail page.
7. Memories list redesigned.
8. New Memory Detail page.
9. Family-facing Capture flow separate from Labs.
10. Timeline redesign.
11. Search redesign.
12. Separate Ask Archive experience.
13. Evidence/citation UI.
14. Settings reorganization.
15. Backup/local state UX.
16. Labs moved to secondary developer area.
17. Mobile navigation.
18. Empty/error/loading/offline states.
19. Accessibility pass.
20. Remove Google clone visual language.
21. Preserve working local-first functionality.
22. Prompt library integrated into capture/person/home.

## P1 — Build after P0 is stable

1. Collections / Chapters.
2. Multi-person timeline comparison.
3. Favorites/starred memories.
4. “Needs context” archive cleanup queue.
5. Prompt favorites.
6. Transcript search + synchronized audio highlight.
7. Better relationship graph interactions.
8. Optional local encryption using browser crypto, only with a carefully designed recovery/key model.
9. Import/export UX improvements.
10. Language metadata and multilingual transcript support if engines support it.
11. Print-friendly memory/collection views.

## P2 — Future exploration

1. Family map / places view.
2. Collaborative multi-device sync, but only if it can preserve the privacy/ownership model.
3. Sharing selected memories through explicit export packages.
4. Interview session mode with queued prompts.
5. Photo face grouping, only with clear consent/privacy design and local processing.
6. Automatic chapter suggestions.
7. Long-term archive migration/version assistant.

Do not let P2 delay P0.

---

# 38. CONTENT MODEL / DATA UX RECOMMENDATIONS

Do not change database schema blindly. Map these concepts onto existing schema first.

## 38.1 Person

Potential fields:

```ts
type Person = {
  id: string;
  fullName: string;
  preferredName?: string;
  relationshipLabel?: string;
  photoRef?: string;
  birthDate?: string;
  birthDatePrecision?: "day" | "month" | "year" | "decade" | "approximate";
  deathDate?: string;
  deathDatePrecision?: "day" | "month" | "year" | "decade" | "approximate";
  birthplace?: string;
  biography?: string;
  notes?: string;
};
```

Only add fields supported by actual requirements.

## 38.2 Memory

Conceptually:

```ts
type Memory = {
  id: string;
  title: string;
  primaryPersonId?: string;
  relatedPersonIds?: string[];
  narratorPersonId?: string;
  sourceType: "audio" | "image" | "document" | "text" | "transcript";
  sourceRef?: string;
  sourceFilename?: string;
  capturedAt?: string;
  memoryDate?: string;
  datePrecision?: "exact" | "year" | "decade" | "approximate" | "unknown";
  place?: string;
  transcript?: string;
  summary?: string;
  tags?: string[];
  privacy?: string;
  integrityHash?: string;
};
```

## 38.3 Relationship

Support custom labels rather than only rigid genealogy.

Conceptually:

```ts
type Relationship = {
  fromPersonId: string;
  toPersonId: string;
  type: string;
  label?: string;
};
```

---

# 39. SEARCH & Q&A PRODUCT RULES

## 39.1 Retrieval

Keep existing hybrid retrieval/graph logic if working.

Family UI should show:

- relevant memory;
- highlighted passage;
- person;
- date/place if available;
- source.

Labs may show:

- vector similarity;
- BM25 score;
- graph boost;
- final score;
- query expansion;
- execution trace.

## 39.2 Citation structure

Every synthesized factual answer should support click-through to archive material.

Preferred citation display:

```text
[1] Interview with Anita · 01:42–02:15
[2] Recipe notebook · page 3
[3] “First railway job” · paragraph 6
```

## 39.3 Uncertainty

If dates or identities conflict, show the conflict.

Example:

`Two memories place the move in different years (1947 and 1948). The archive does not have enough evidence to resolve which is correct.`

Do not “fix” family history silently.

---

# 40. PERFORMANCE REQUIREMENTS

The archive may contain large audio/images. Design accordingly.

## 40.1 Requirements

- lazy-load media previews;
- avoid loading full audio blobs for every memory card;
- virtualize very long lists if archive size warrants;
- optimize thumbnails;
- use responsive image sizes;
- split developer Labs code away from main archive bundle where practical;
- keep server/client boundaries intentional;
- do not turn every page into a client component;
- avoid global state for data that can remain route/local state;
- debounce search appropriately;
- show optimistic local saves only if safe;
- preserve source media reliably before announcing completion.

## 40.2 Perceived performance

- render archive shell immediately;
- skeleton content areas;
- show source preview as soon as selected;
- stream/progress long processing when possible;
- do not block the entire UI because optional AI backend is unavailable.

---

# 41. SECURITY & PRIVACY IMPLEMENTATION GUARDRAILS

1. Do not expose API keys in browser UI or client bundles.
2. Never print secret values in status cards.
3. If a cloud LLM is optional, require an intentional configuration state.
4. Do not silently send original family media to an external provider.
5. Send the minimum needed context when cloud assistance is enabled.
6. Clearly differentiate local-only versus cloud-assisted processing.
7. Preserve export/backup integrity checks.
8. Do not claim encryption if not implemented.
9. Sanitize rendered imported/OCR text.
10. Treat imported filenames and metadata as untrusted display content.
11. Keep destructive actions confirmable and recoverable where feasible.

---

# 42. FORM DESIGN RULES

- labels above fields;
- helper text only when needed;
- required fields visibly marked, but minimize required fields;
- inline validation after interaction, not before;
- preserve user's work if a processing step fails;
- `Save` / `Continue` actions must remain predictable;
- do not use modal-on-modal flows;
- use drawers for secondary context, dialogs for decisions;
- show unsaved changes warning only when meaningful;
- allow approximate dates without forcing fake exact dates.

---

# 43. DATE & TIME UX

Family memory rarely has perfect timestamps.

Support display forms such as:

```text
12 March 1964
March 1964
1964
c. 1964
late 1960s
before 1972
date unknown
```

If the schema cannot yet represent every form, at minimum support:

- exact date;
- year;
- approximate year;
- unknown.

Do not show `01/01/1964` when only 1964 is known.

---

# 44. TAGGING & THEMES

Tags should help retrieval, not become visual confetti.

## 44.1 Suggested themes

- childhood;
- school;
- work;
- migration;
- marriage;
- parenting;
- food;
- festivals;
- faith;
- travel;
- home;
- friendship;
- hardship;
- turning points;
- values;
- family lore.

## 44.2 UI rules

- show max 2–3 tags on cards;
- full set on detail;
- allow freeform tags if current architecture supports them;
- normalize case/duplicates;
- do not assign a unique color to every tag.

---

# 45. SOURCE PROVENANCE SYSTEM

This should become a recognizable product motif.

## 45.1 Source badge examples

```text
Original audio
Original photograph
Scanned document
Written memory
Imported transcript
```

## 45.2 Provenance panel

On detail pages:

```text
Source
Original audio
Captured: 12 June 2026
Duration: 18:42
Filename: interview-anita-03.mp3
Transcript: reviewed
Integrity: verified
```

Avoid exposing raw implementation jargon such as blob keys in standard UI.

## 45.3 Citation visual

Use a consistent icon/number pattern across Search and Ask.

Citations should look clickable and open the exact source context.

---

# 46. RECORDING UX DETAILS

## 46.1 Before recording

Show:

- selected person;
- optional prompt;
- microphone source only if selection is supported;
- simple permission request.

## 46.2 During recording

Show:

- timer;
- waveform/activity;
- pause/resume;
- finish;
- prompt text;
- recording state visible through text, not just red color.

## 46.3 After recording

Immediately confirm the original file is safe before expensive transcription steps.

Ideal state sequence:

```text
Recording saved
↓
Transcribing
↓
Ready to review
```

## 46.4 Interrupted recording

If the browser closes/crashes and recovery is technically possible, surface recovery. If not, do not promise it.

---

# 47. OCR / DOCUMENT UX DETAILS

1. Show original image/PDF and extracted text side-by-side on desktop.
2. On mobile use tabs: `Source | Text`.
3. Let user edit OCR output.
4. Preserve line breaks when meaningful for letters/recipes.
5. Offer crop/rotate only if implementation effort is reasonable.
6. Never replace original scan with cleaned OCR text.
7. For recipes, do not automatically turn text into health/nutrition claims.

---

# 48. FAMILY GRAPH UX DETAILS

The graph is a means of navigation, not the primary archive interface.

## Family-facing graph

- small;
- person-centered;
- human relationship labels;
- max 1–2 hops by default;
- click person to profile;
- avoid technical node terminology.

## Labs graph

May expose:

- node types;
- edge IDs;
- traversal depth;
- graph query details;
- raw topology;
- scores.

---

# 49. MICROCOPY LIBRARY

Use consistent action language.

## Creation

- `Add person`
- `Preserve a memory`
- `Record a conversation`
- `Add source`
- `Write a memory`

## Review

- `Review transcript`
- `Correct text`
- `Add context`
- `Save memory`

## Retrieval

- `Search the archive`
- `Ask your archive`
- `View source`
- `Open memory`
- `Show supporting passage`

## Backup

- `Choose backup folder`
- `Back up now`
- `Export archive`
- `Restore backup`
- `Verify integrity`

## AI states

- `Local model ready`
- `Local model unavailable`
- `Cloud assistance off`
- `Cloud-assisted answer`
- `Not enough archive evidence`

Avoid:

- `Generate magic`;
- `AI-powered everything`;
- `Supercharge`;
- `Unlock insights`;
- `Knowledge graph intelligence` in family-facing copy.

---

# 50. SAMPLE DEMO ARCHIVE RULES

If the public demo uses Anita Shah / family sample content:

1. Keep names, dates, places, and relationships internally consistent.
2. Clearly label it `Sample archive`.
3. Do not imply sample people are real unless they actually are and consent exists.
4. Use the same sample source IDs across homepage, search, timeline, and Ask.
5. Avoid using fabricated direct quotes as factual real-person quotes unless they are explicitly fictional/sample copy.
6. Prefer short sample excerpts over huge prefilled datasets.

---

# 51. HOME PAGE CONTENT DECK — FINAL COPY STARTER

Use this as the default rewrite unless repository context suggests better real sample content.

## Navigation

```text
Know Your Parents
How it works
Privacy
Questions
For builders
Explore sample
Open archive
```

## Hero

```text
A private living archive for family memory

Keep the stories you don't want to lose.

Record a parent or grandparent, scan the recipe card, save the old photograph, or write down the story yourself. Know Your Parents keeps each memory connected to the people, places, dates, and original sources that give it meaning.

Start your archive
Explore a sample family

Local-first · Portable · Source-grounded · Core archive works without a paid subscription
```

## Section 2

```text
Keep the voice. Keep the context.

A transcript is useful, but the pause before a sentence, the handwriting on a recipe card, and the names hidden inside a story matter too. Keep the original source beside the searchable memory.
```

## Section 3

```text
From conversation to living archive.

1. Choose a person
Start with someone whose stories you want to preserve.

2. Ask or bring a source
Use a question, an old photograph, a recipe, a letter, or a memory you already know.

3. Record, scan, or write
Keep the original while the archive creates a searchable text layer.

4. Add context
Connect the memory to people, dates, places, relationships, and themes.
```

## Section 4

```text
See a life, not a folder of files.

Memories become easier to understand when they stay connected to the person who lived them, the time they happened, and the people around them.
```

## Section 5

```text
Ask the archive. Inspect the answer.

Ask a natural question. Every answer should point back to the memories it used—and say when the archive does not know enough.
```

## Section 6

```text
You do not need to know what to ask.

Start with one ordinary detail. The best stories often arrive after it.
```

## Privacy section

```text
Your family archive should not need an audience.

The core archive is designed around local storage and portable files. You decide when to export, back up, or use an optional cloud-assisted feature.
```

## Builders section

```text
Built beyond the chatbot.

Durable archive storage, source-preserving ingestion, lexical and semantic retrieval, kinship-aware context, grounded answers, and explicit refusal behavior.
```

## Final CTA

```text
Start with one voice.

You do not need a complete family tree. Preserve one story today and let the archive grow from there.

Start your archive
Browse conversation starters
```

---

# 52. APP HOME CONTENT DECK — FINAL COPY STARTER

```text
Your family archive

Continue the story.

Pick up an unfinished memory, revisit someone, or begin with a new question.

+ Preserve a memory
Add a person
```

### Prompt block

```text
A question worth asking

What family tradition would you be sad to see disappear?

Record an answer
Another question
```

### Backup block

If configured:

```text
Archive backup
Backed up today to “Family Archive”.
```

If not configured:

```text
Archive backup
This archive is only on this device right now.
Choose a backup folder
```

---

# 53. DESIGN IMPLEMENTATION STRUCTURE

Adapt to the repository, but aim for a structure similar to:

```text
app/
  (marketing)/
    page.tsx
    privacy/
    how-it-works/
    architecture/
  archive/
    layout.tsx
    page.tsx
    people/
      page.tsx
      [personId]/page.tsx
    memories/
      page.tsx
      [memoryId]/page.tsx
    capture/page.tsx
    timeline/page.tsx
    search/page.tsx
    ask/page.tsx
    collections/page.tsx
    settings/page.tsx
  labs/
    layout.tsx
    page.tsx
    ingestion/page.tsx
    graph/page.tsx
    retrieval/page.tsx
    assistant/page.tsx
    evals/page.tsx

components/
  ui/
  archive/
  people/
  memories/
  capture/
  search/
  ask/
  timeline/
  labs/

lib/
  archive/
  db/
  search/
  graph/
  ai/
  backup/
  types/
```

Do not restructure solely for aesthetics if it risks working functionality.

---

# 54. DESIGN TOKEN IMPLEMENTATION

Create centralized tokens in CSS/Tailwind configuration.

Suggested semantic class vocabulary:

```text
bg-background
bg-surface
bg-surface-subtle
text-foreground
text-muted-foreground
border-border
bg-primary
text-primary-foreground
bg-accent-soft
text-accent
bg-success-soft
text-success
```

Avoid inline Tailwind values such as:

```text
bg-[#1A73E8]
text-[#202124]
```

throughout page components.

One-off colors should be rare.

---

# 55. FRONTEND ENGINEERING RULES

1. Use Server Components by default where useful; mark client components only for interactions/browser APIs.
2. Browser database and File System Access logic should remain in safe client boundaries.
3. Keep media/object URL lifecycle controlled; revoke temporary URLs when appropriate.
4. Use stable IDs/keys from archive records.
5. Keep loading and error boundaries close to routes/features.
6. Do not make the archive depend on a successful cloud call to render.
7. Preserve progressive enhancement where possible.
8. Use semantic HTML before ARIA.
9. Reuse components; avoid 14 independent page style systems.
10. Keep Labs dependencies/code isolated from consumer-facing bundle where reasonable.
11. Do not rewrite core retrieval/data logic unless necessary for the UI or bug fixes.
12. Add migrations/versioning if database shape changes.
13. Back up/migrate user data before destructive schema transformations.

---

# 56. QA / ACCEPTANCE CRITERIA

The redesign is not complete until these are true.

## 56.1 Visual

- [ ] No Google quad-color logo.
- [ ] Google Blue is no longer the dominant brand color.
- [ ] Main archive does not resemble Google Workspace.
- [ ] Labs do not pretend to be Google AI Studio.
- [ ] Consistent warm archival visual identity across marketing + archive.
- [ ] Light and dark mode both work.
- [ ] Cards, buttons, tags, and inputs follow one token system.
- [ ] No random gradients, neon AI glows, or excessive glassmorphism.

## 56.2 Product hierarchy

- [ ] Family archive is primary.
- [ ] Developer Labs are secondary.
- [ ] “Preserve a memory” is a first-class action.
- [ ] People and memories have dedicated detail pages.
- [ ] Search and Ask are clearly different.
- [ ] Evidence/source is visible on memory details and Ask answers.
- [ ] Backup status is understandable.

## 56.3 Functional preservation

- [ ] Existing IndexedDB/Dexie archive functionality still works.
- [ ] Recording/import still works.
- [ ] Audio remains retrievable/playable.
- [ ] OCR/transcription flows still work or degrade safely.
- [ ] Search works.
- [ ] Graph relationships still work.
- [ ] Q&A/refusal system still works.
- [ ] Export still works.
- [ ] Backup/local directory functions still work where browser supports them.
- [ ] Labs still expose technical diagnostics.

## 56.4 UX

- [ ] First-time user knows how to start.
- [ ] Adding first person takes minimal required input.
- [ ] Capture flow explains source safety and processing.
- [ ] Transcript can be reviewed before being treated as canonical text.
- [ ] Approximate dates are supported in UI.
- [ ] Empty states always suggest a valid next action.
- [ ] Failures do not destroy the original source.
- [ ] Main archive remains useful without LLM connectivity.

## 56.5 Accessibility

- [ ] Full keyboard navigation.
- [ ] Focus visible everywhere.
- [ ] Forms labelled.
- [ ] Contrast pass.
- [ ] Reduced motion respected.
- [ ] Mobile controls large enough.
- [ ] Graph has non-visual alternative.
- [ ] Audio has transcript path.
- [ ] No state relies on color alone.

## 56.6 Responsive

Test at minimum:

```text
360 × 800
390 × 844
768 × 1024
1024 × 768
1280 × 800
1440 × 900
```

- [ ] no horizontal overflow;
- [ ] bottom nav works on phone;
- [ ] desktop sidebar works;
- [ ] memory detail collapses elegantly;
- [ ] capture remains usable one-handed;
- [ ] transcript remains readable.

---

# 57. IMPLEMENTATION PHASES

Do not attempt the entire redesign as uncontrolled parallel changes.

## Phase 1 — Foundation

- audit current routes/components/data dependencies;
- create design tokens;
- typography;
- global primitives;
- archive shell;
- responsive navigation;
- base empty/error/loading patterns.

## Phase 2 — Core archive

- Archive Home;
- People;
- Person Detail;
- Memories;
- Memory Detail;
- local archive status.

## Phase 3 — Capture

- capture chooser;
- recording/import/document flows;
- transcript/OCR review;
- context form;
- save confirmation.

## Phase 4 — Retrieval

- Search;
- Ask;
- evidence drawer;
- no-evidence states;
- scoped questions.

## Phase 5 — Timeline + settings

- timeline redesign;
- backup UX;
- AI/privacy settings;
- export/restore;
- appearance.

## Phase 6 — Public product

- new homepage;
- privacy page;
- architecture page;
- prompt content.

## Phase 7 — Labs

- secondary developer shell;
- ingestion;
- graph;
- retrieval;
- assistant;
- evals.

## Phase 8 — QA and polish

- accessibility;
- responsive testing;
- motion;
- performance;
- browser compatibility;
- data migration validation;
- visual consistency audit.

---

# 58. EXPECTED DELIVERABLES FROM THE IMPLEMENTING AGENT

The agent should not stop after producing mockups or a plan.

Deliver:

1. working redesigned app in the existing repository;
2. all P0 routes implemented or adapted;
3. reusable design-system components;
4. centralized design tokens;
5. updated copy;
6. responsive behavior;
7. preserved local-first archive operations;
8. redesigned Labs;
9. accessibility improvements;
10. a short `REDESIGN_NOTES.md` documenting:
   - changed routes;
   - data migrations;
   - new components;
   - unimplemented P1/P2 features;
   - known browser limitations;
   - privacy-impacting changes;
   - how to test capture/search/Ask/backup.

---

# 59. DO NOT DO THESE THINGS

1. Do not replace the project with a static Figma-like mockup.
2. Do not delete complex working features to make the redesign easier.
3. Do not convert everything into generic shadcn/Tailwind defaults without customization.
4. Do not keep Google brand colors/logo styling as the main identity.
5. Do not make AI the first item in every navigation.
6. Do not add a chat bubble on every page.
7. Do not hide original sources after transcription/OCR.
8. Do not imply uncertain family dates are exact.
9. Do not fabricate “AI insights” from sample data.
10. Do not create fake cloud sync.
11. Do not add a required paid API.
12. Do not expose secrets/environment values.
13. Do not add excessive dashboards/KPI cards.
14. Do not overuse pills.
15. Do not overuse gradients.
16. Do not use tiny grey text for important family context.
17. Do not use animation that distracts from reading/listening.
18. Do not make Labs visual language leak into the family archive.
19. Do not hardcode demo counts into production archive pages.
20. Do not call a cloud-assisted feature private/local without accurately reflecting its behavior.

---

# 60. FINAL PRODUCT CHECK

Before considering the redesign complete, open the app as three different people:

## Test A — nontechnical family user

Can they:

- understand what the product is;
- add a person;
- record a story;
- review it;
- find it again;
- understand where it is stored?

## Test B — future relative

Can they:

- understand who a person is;
- navigate relationships;
- listen to the original source;
- trace a generated answer back to memories;
- see uncertainty instead of fabricated precision?

## Test C — technical reviewer

Can they:

- understand the architecture;
- inspect ingestion;
- inspect retrieval scores;
- inspect the graph;
- inspect refusals/evals;
- verify that the engineering depth still exists without dominating the consumer experience?

If all three are true, the redesign has achieved the intended balance.

---

# 61. ONE-PARAGRAPH NORTH STAR

**Know Your Parents should feel like opening a beautifully organized family archive that happens to be intelligent. The first thing a user notices should be a person, a voice, a photograph, a question, or a memory—not a model provider, vector score, system metric, or AI console. The product should preserve original sources, help users add context without forcing precision, make relationships and chronology understandable, answer questions only from archive material, show its sources, and remain useful when AI is unavailable. Visually, it should move from Google imitation to a distinct warm archival identity built from Deep Pine, warm paper, terracotta, amber, editorial serif typography, restrained motion, generous reading space, and highly accessible interaction patterns.**

---

# END OF MASTER REDESIGN PROMPT
