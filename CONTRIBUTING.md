# Contributing

Install dependencies with `npm install`, then run `npm run dev`. Before submitting a change, run `npm test` and `npm run build`.

Keep the application local-first. Records, media, search, answers, and backups must work without a server, login, API key, analytics, or network service for family data. Optional public model-file downloads must require an explicit user action, keep all inference on-device, and have a cached offline path. Keep fonts and app assets local. Add meaningful regression tests for changes to archive formats or persistence. Fixtures must be fictional and must never seed a user's real archive.

Explain the problem, final behavior, and validation in your pull request. Keep every Git commit subject to exactly four words, for example:

- `Improve local memory capture`
- `Fix portable archive imports`
- `Verify offline archive durability`

Changes to the IndexedDB structure need a forward-compatible Dexie version migration. Never clear a user's database as part of an update. Preserve the import/export schema or provide explicit version migration support.

Interface catalogs are bundled and must not depend on remote translation services. Keep user content literal. Preserve interpolation slots and check the language selection and script fonts with `npm test`. Regional preview catalogs require native-speaker review; see [translation guidance](src/locales/README.md).
