# Know Your Parents

A local-first family story archive. Preserve the people, stories, recordings, photographs, and milestones that make your family yours.

**No account. No backend. No cloud storage. No API keys. No analytics.**

The website host serves the application files. It never receives your family records, recordings, searches, or questions. Everything runs in the browser. The source is available under the [MIT license](LICENSE).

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

Files referenced by snapshots are retained for recovery. Unreferenced files are removed when no retained snapshot needs them. The service worker's separate cache contains app assets only.

Browser storage is **not an independent backup**. Clearing site data, changing browsers, using another domain, or losing the device can make a local archive unavailable. Export a JSON backup regularly. In Settings, “Protect device storage” requests browser persistence where supported; it does not prevent deliberate data clearing. Records are not encrypted by this app; use your device's normal security and disk encryption.

There is no automatic device sync or family sharing. “Family” and “Private” are organizational labels, not access controls. Transfer an archive explicitly by downloading and importing its JSON backup. Imported attachments stay local too; remote media URLs are rejected.

## Audio, images, and documents

Microphone recording requires HTTPS or localhost and permission from the browser. Media format support follows the browser. Audio, video, photos, and PDFs are preserved without transcription or OCR. Add a description or transcript yourself to make them searchable. Plain text, Markdown, and CSV attachments can supply the story text automatically. Nothing is sent to an AI provider.

## Source map

- `src/main.tsx`: app startup, routes, live local data, and landing page.
- `src/components/family-workspace.tsx`: archive screens and user flows.
- `src/components/workspace-shell.tsx`: responsive navigation.
- `src/lib/local-store.ts`: local transactions, files, backups, import/export.
- `src/lib/archive-schema.ts`: runtime and reference validation.
- `src/lib/retrieval.ts`, `advisor.ts`, `timeline.ts`: browser-only archive tools.
- `scripts/build-local.mjs`: static build and offline app cache generation.
- `tests/local-archive.test.ts`: durability, import, relationship, search, and safety regressions.

The historical `report.md` and redesign prompt describe the earlier prototype, not this version's architecture. Git history preserves the original prototype. The current application has no server API routes, authentication integration, Python service, or hosted database bindings.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep all archive processing on the user's device. Never add telemetry, uploads, remote fonts, authentication requirements, or cloud storage to the core app. Commit messages must contain exactly four words.
