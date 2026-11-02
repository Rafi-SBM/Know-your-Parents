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

Browser storage is **not an independent backup**. Clearing site data, changing browsers, using another domain, or losing the device can make a local archive unavailable. Export a JSON backup regularly. In Settings, “Protect device storage” requests browser persistence where supported; it does not prevent deliberate data clearing. Records are not encrypted by this app; use your device's normal security and disk encryption.

There is no automatic device sync or family sharing. “Family” and “Private” are organizational labels, not access controls. Transfer an archive explicitly by downloading and importing its JSON backup. Imported attachments stay local too; remote media URLs are rejected.

## New archive tools

### Guided interviews

Open **Guided interview** and choose Childhood, First job, or Family traditions. Each topic has five questions. Answers can contain notes, audio, or both. Pause and resume an active recording; stop it before switching questions. Notes save as you type, and stopped recordings persist inside the interview draft. Return later from the draft list. Finishing creates one memory for each answered question, with its recordings attached. Unanswered questions are skipped. Drafts are stored in IndexedDB, but are not included in archive exports until the interview is finished.

### Family tree

Open **Family tree** to explore parent/child and partner relationships. Scroll or zoom large trees and select a person to see their biography, linked memories, and milestones. Photo tags also link a photo story to the tagged person's profile. Edit actual relationships through People.

### Photo stories

Choose a JPEG, PNG, WebP, or GIF; add a caption, a location, and a date at year, month, or day precision. Approximate dates are explicitly marked. Choose a person and click their position in the photo, or use the keyboard-accessible center-tag button. Record optional narration and save it with the photo. Existing photo details can be edited. Tags are manual identification, not face recognition. Metadata and narration survive JSON export/import.

### Offline transcription

Open **Transcribe audio** and explicitly choose **Download speech model**. This downloads the multilingual `onnx-community/whisper-tiny` q8 model at revision `ff4177021cc41f7db950912b73ea4fdf7d01d8e7`, plus a same-origin WebAssembly engine. The combined download is roughly 100 MB. Model files come from Hugging Face and are cached on the device; audio is never included in these requests. The inference worker has remote-model access disabled during transcription and reopens cached model files only. The large engine is excluded from the initial app cache, so ordinary archive users do not download it.

Select a saved recording or a local audio/video file, choose the spoken language, and transcribe up to 30 minutes / 25 MB. Review and edit the transcript before saving. Transcripts from saved recordings append to the existing narrative. Imported recordings can be saved as new memories alongside the reviewed text. Cancellation stops the worker without changing the source. Removing the optional model removes only model caches, not recordings or saved transcripts.

This small model can make mistakes, particularly with names, accents, background noise, and less well-represented languages. Processing speed and audio format support depend on the browser and device. Model caches can be cleared by the browser; a missing engine requires another explicit download. There are no inference API calls or keys.

### Family book

Open **Family book**, choose the people and individual memories to include, and optionally include photographs and milestones. The preview updates immediately. **Print / save PDF** uses the browser's print dialog with an A4 layout. **Download printable book** creates a self-contained HTML file with selected photos embedded; it opens offline and can be printed or saved as PDF later. Audio/video remain in the archive rather than the printed book. Nothing is sent to a publishing service.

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
