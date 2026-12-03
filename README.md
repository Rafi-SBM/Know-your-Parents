# Know Your Parents

A local-first family story archive. Preserve the people, stories, recordings, photographs, and milestones that make your family yours.

**No account. No backend. No cloud storage. No API keys. No analytics.**

The website host serves the application files. It never receives your family records, recordings, searches, or questions. Everything runs in the browser. Offline transcription is optional: an explicit download retrieves public speech-model files; it never sends audio to a service. The source is available under the [MIT license](LICENSE).

## Run it

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open the localhost address printed by Vite. There is nothing else to configure.

```sh
npm test
npm run build
npm run preview
```

The production build is a static `dist/` folder. Serve it from any static host over HTTPS (or localhost). Navigation uses hash routes, so deep links and offline navigation work without server rewrite rules. Opening `index.html` through `file://` is not supported.

## Deploy to Vercel

The app is a static Vite project. `vercel.json` sets the build command, output directory, and cache policy for app assets and the offline worker. No server functions, environment variables, database, or accounts are needed.

```sh
vercel link
vercel --prod
```

Choose your own Vercel account and project when prompted. `dist/` contains the complete app. The `.vercelignore` file excludes local output, private environment files, and prototype documentation from deployment.

An archive belongs to the browser **and the exact site address**. When moving from one host to another, download a full JSON backup from the old address, then import it at the new address. Hosting changes never transfer family data automatically.

## Interface

The interface uses Material-style navigation, outlined fields, a single global search, and self-hosted Roboto. It is independent open-source software, not a Google product. The bundled Roboto font is covered by its [OFL license](public/fonts/roboto-OFL.txt). All fonts and interface assets are served with the app and cached locally for offline use.

The root URL opens a welcome page with an original family illustration, feature links, and an explanation of device-only storage. Choose **Open archive** to enter the workspace at `/#/archive`. The welcome page works without opening the archive database. The family-and-book icon is included as SVG and installable PNG icons; the empty archive includes a matching introduction.

## What works

- **People:** create and edit profiles, birthdays, birthplaces, biographies, memorial profiles, and reciprocal parent/child/spouse relationships. Parent cycles are rejected.
- **Memories:** write stories, record microphone audio, or attach photos, audio, video, PDFs, and text files. Recordings and attachments are stored as local blobs, with playback and downloads. Each attachment is limited to 25 MB.
- **Organization:** filter memories by person or topic, read the complete story, edit it, reassign it, or remove it with backup recovery.
- **Timeline:** add, edit, and remove dated milestones. Birthdays and approximate dates discovered in story text also appear. Approximate dates are labeled.
- **Search:** local keyword ranking across titles, narratives, topics, names, and relationships, with a lightweight hashed-text similarity score and kinship weighting. No embedding model or external service runs.
- **Ask the archive:** local, deterministic answers made from relevant story excerpts and clickable citations. It refuses questions without matching evidence. This is retrieval, not a generative AI model.
- **Backups:** every change saves the previous archive. The latest 100 snapshots remain local and can be restored. Restoring also preserves the archive being replaced.
- **Export/import:** a complete JSON export embeds attachment bytes for transfer to another browser or device. CSV exports the people, memories, and events. Imports are validated and reviewed before replacement.
- **Integrity and concurrent tabs:** SHA-256 archive verification and version checks prevent stale tabs from silently overwriting newer changes.
- **Offline:** the production service worker caches only app files. After the first successful visit, the app opens offline. Local records never enter the app cache.

## Where your data lives

Dexie manages an IndexedDB database named `KnowYourParentsLocalArchive` in the current browser profile and website origin:

| Store | Contents |
| --- | --- |
| `archives` | Current family archive and its SHA-256 fingerprint |
| `files` | Original recordings and attachment blobs |
| `snapshots` | Up to 100 earlier archive versions |
| `interviews` | Saved interview notes and recorded answer drafts |

Files referenced by snapshots are retained for recovery. Unreferenced files are removed when no retained snapshot needs them. The service worker's separate cache contains app assets only. Optional speech-model and engine caches contain public model files only.

Browser storage is **not an independent backup**. Clearing site data, changing browsers, using another domain, or losing the device can make a local archive unavailable. Download a password-protected backup regularly. In Settings, “Protect device storage” requests browser persistence where supported; it does not prevent deliberate data clearing. Records in the browser are not encrypted by this app; use your device's normal security and disk encryption. Password-protected downloaded backups are encrypted before leaving the browser.

There is no automatic device sync or family sharing. “Family” and “Private” are organizational labels, not access controls. Transfer an archive explicitly by downloading and importing its JSON backup. Imported attachments stay local too; remote media URLs are rejected.

## New archive tools

### Password-protected backups

In **Settings & backups**, enter and confirm a password of at least 12 characters, then choose **Download encrypted backup**. The `.kypbackup` file includes the complete archive, embedded attachments, and saved interview drafts. Encryption uses browser Web Crypto: AES-256-GCM with a fresh 96-bit IV, a random 128-bit salt, and PBKDF2-SHA256 with 600,000 iterations. Passwords and derived keys are never saved by the app. The password cannot be recovered. It protects the downloaded file, not access to the existing browser archive.

Choose the encrypted file and enter its password to unlock a contents preview. Nothing is replaced until you explicitly restore it. The current archive is retained in Earlier versions; existing interview drafts are kept, and a conflicting imported draft is added as another copy rather than overwriting newer work. Damaged files and wrong passwords do not modify the archive. Open JSON and CSV exports remain available and are explicitly labelled as unencrypted.

The visible **Last backup download** date records when the encrypted file download was initiated; browsers do not report whether it was subsequently moved or deleted. A weekly reminder appears when archive records or saved drafts have changed. Reminders can be disabled or snoozed for a week. These preferences and receipts stay in local browser storage. A complete backup payload can be up to 100 MB before encryption; the encrypted input limit is 145 MB to accommodate base64 encoding.

### Simple parent mode

Use the header's accessibility button or **Settings → Simple parent mode**. Text, fields, and buttons grow; navigation is simplified; interview notes can be expanded when wanted. An interview still shows one question at a time, and its recording bar stays visible while scrolling. You can turn the mode off at any time. The setting is local to this device.

### Interface languages

The language selector contains **40 Indian languages plus English**, with at most two state or union-territory coverage anchors per selection. The list includes the 22 scheduled languages plus 18 regional languages; it is a coverage selection rather than a strict nationwide Census ranking. Every language is usable everywhere. See [the exact list](docs/languages.md).

The interface uses bundled, offline i18next/react-i18next catalogs and self-hosted Noto script fonts. No family text is sent for translation. Switching changes menus, instructions, and interview questions while retaining open answers and recorders. Urdu, Kashmiri, and Sindhi have right-to-left layouts. Family records keep their original language. The interface selector is separate from the speech model's spoken-language setting.

Translations are machine-assisted drafts. Eight adapted regional catalogs are marked **community previews**, with notices in Settings; they need native-speaker editing and have not been certified as accurate translations. Details and contribution guidance are in [translation notes](src/locales/README.md).

### Playable search and favourite moments

Saved timed transcripts keep each reviewed sentence tied to its recording. A matching search sentence opens playback at that time, and the saved transcript also offers timestamp buttons. Older plain-text transcripts have no recoverable timings; transcribe their original recordings again to add playback links. Language-aware token matching preserves Indian-script combining marks.

Open a memory and choose **Save a favourite moment** to keep a quote, a note, or a recording excerpt of up to three minutes. Enter seconds or `minutes:seconds`. You can also bookmark a timed transcript sentence. **Favourites** provides playback and an on-device WAV clip download. Removing a favourite keeps the original story and recording. Choose individual highlights when creating a family book, including highlights from a memory whose full narrative is not selected.

### Guided interviews

Open **Guided interview** and choose Childhood, First job, or Family traditions. Each topic has five questions. Answers can contain notes, audio, or both. Pause and resume an active recording; stop it before switching questions. Notes save as you type, and stopped recordings persist inside the interview draft. Return later from the draft list. Finishing creates one memory for each answered question, with its recordings attached. Unanswered questions are skipped. Drafts are stored in IndexedDB and included in password-protected backups. Plain JSON exports include finished interviews only. If an imported archive lacks a draft’s original person, its answers and recordings are retained and the interview screen lets you choose a new family member.

### Family tree

Open **Family tree** to explore parent/child and partner relationships. Scroll or zoom large trees and select a person to see their biography, linked memories, and milestones. Photo tags also link a photo story to the tagged person's profile. Edit actual relationships through People.

### Photo stories

Choose a JPEG, PNG, WebP, or GIF; add a caption, a location, and a date at year, month, or day precision. Approximate dates are explicitly marked. Choose a person and click their position in the photo, or use the keyboard-accessible center-tag button. Record optional narration and save it with the photo. Existing photo details can be edited. Tags are manual identification, not face recognition. Metadata and narration survive JSON export/import.

### Offline transcription

Open **Transcribe audio** and explicitly choose **Download speech model**. This downloads the multilingual `onnx-community/whisper-tiny` q8 model at revision `ff4177021cc41f7db950912b73ea4fdf7d01d8e7`, plus a same-origin WebAssembly engine. The combined download is roughly 100 MB. Model files come from Hugging Face and are cached on the device; audio is never included in these requests. The inference worker has remote-model access disabled during transcription and reopens cached model files only. The large engine is excluded from the initial app cache, so ordinary archive users do not download it.

Select a saved recording or a local audio/video file, choose the spoken language, and transcribe up to 30 minutes / 25 MB. Review and edit each timed sentence before saving; its recording time is preserved. Transcripts from saved recordings append to the existing narrative. Imported recordings can be saved as new memories alongside the reviewed text. Cancellation stops the worker without changing the source. Removing the optional model removes only model caches, not recordings or saved transcripts.

This small model can make mistakes, particularly with names, accents, background noise, and less well-represented languages. Processing speed and audio format support depend on the browser and device. Model caches can be cleared by the browser; a missing engine requires another explicit download. There are no inference API calls or keys.

### Family book

Open **Family book**, choose the people and individual memories to include, and optionally include photographs and milestones. The preview updates immediately. **Print / save PDF** uses the browser's print dialog with an A4 layout. **Download printable book** creates a self-contained HTML file with selected photos embedded; it opens offline and can be printed or saved as PDF later. Favourite quotes and audio ranges can be selected independently of full memories. Selected audio excerpts are trimmed on-device to WAV and embedded in the downloaded HTML book; printed copies show their quotes and times. Original full recordings remain in the archive. Nothing is sent to a publishing service.

## Audio, images, and documents

Microphone recording requires HTTPS or localhost and permission from the browser. Media format support follows the browser. Each attachment is limited to 25 MB. Plain text, Markdown, and CSV attachments can supply story text automatically. OCR is not included. Photos, recordings, and PDFs are always preserved as original attachments, whether or not text is added.

## Source map

- `src/main.tsx`: app startup, routes, and live local data.
- `src/components/family-workspace.tsx`: archive screens and user flows.
- `src/components/workspace-shell.tsx`: responsive navigation.
- `src/lib/local-store.ts`: local transactions, files, backups, import/export.
- `src/lib/archive-schema.ts`: runtime and reference validation.
- `src/lib/retrieval.ts`, `advisor.ts`, `timeline.ts`: browser-only archive tools.
- `src/lib/interviews.ts`, `photos.ts`, `family-tree.ts`, `family-book.ts`: new archive tools and portable metadata.
- `src/workers/transcription.worker.ts`: cached model loading and on-device speech inference.
- `scripts/build-local.mjs`: static build and offline app cache generation.
- `tests/local-archive.test.ts`: durability, import, relationship, search, and safety regressions.

The historical `report.md` and redesign prompt describe the earlier prototype, not this version's architecture. Git history preserves the original prototype. The current application has no server API routes, authentication integration, Python service, or hosted database bindings.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep all archive processing on the user's device. Never add telemetry, uploads, remote fonts, authentication requirements, or cloud storage to the core app. Commit messages must contain exactly four words.
