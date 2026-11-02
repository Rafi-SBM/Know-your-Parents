import type { InterviewDraft } from "./interview-types";
import Dexie, { type Table } from "dexie";
import { createDefaultArchive, validateArchive } from "./archive-schema";
import type {
  FamilyArchive,
  Person,
  Story,
  LifeEvent,
  BackupSnapshot,
  MediaTranscript,
} from "./archive-types";

type ArchiveRecord = { id: string; archive: FamilyArchive; hash: string };
type SnapshotRecord = BackupSnapshot & { archive: FamilyArchive };
export type LocalMedia = { id: string; blob: Blob; name: string };
export class ArchiveDatabase extends Dexie {
  interviews!: Table<InterviewDraft, string>;
  archives!: Table<ArchiveRecord, string>;
  snapshots!: Table<SnapshotRecord, string>;
  files!: Table<LocalMedia, string>;
  constructor(dbName = "KnowYourParentsLocalArchive") {
    super(dbName);
    this.version(1).stores({
      archives: "id",
      snapshots: "fileName,createdAt",
      files: "id",
    });
    this.version(2).stores({ interviews: "id,personId,updatedAt" });
  }
}
export const db = new ArchiveDatabase();
export async function sha256(content: string) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(content),
  );
  return Array.from(new Uint8Array(buffer), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function readArchive() {
  let row = await db.archives.get("primary");
  if (!row) {
    const archive = createDefaultArchive();
    archive.archiveId = crypto.randomUUID();
    const next = {
      id: "primary",
      archive,
      hash: await sha256(JSON.stringify(archive)),
    };
    await db.transaction("rw", db.archives, async () => {
      if (!(await db.archives.get("primary"))) await db.archives.add(next);
    });
    row = (await db.archives.get("primary"))!;
  }
  return {
    archive: row.archive,
    integrityCheckPassed:
      row.hash === (await sha256(JSON.stringify(row.archive))),
    hash: row.hash,
  };
}
export async function saveArchive(
  input: FamilyArchive,
  expectedVersion?: string,
  newFiles: LocalMedia[] = [],
  importedDrafts?: InterviewDraft[],
) {
  const check = validateArchive(input);
  if (!check.isValid) throw new Error(check.errors.slice(0, 3).join(" "));
  const current = await readArchive();
  const expected = expectedVersion || input.updatedAt;
  if (expected !== current.archive.updatedAt)
    throw new Error(
      "This archive changed in another tab. Refresh the page and try again.",
    );
  const archive = {
    ...input,
    updatedAt: new Date(
      Math.max(Date.now(), Date.parse(current.archive.updatedAt) + 1),
    ).toISOString(),
  };
  const hash = await sha256(JSON.stringify(archive));
  await db.transaction(
    "rw",
    [db.archives, db.snapshots, db.files, db.interviews],
    async () => {
      const latest = await db.archives.get("primary");
      if (latest?.archive.updatedAt !== expected)
        throw new Error(
          "This archive changed in another tab. Refresh and try again.",
        );
      for (const media of archive.media) {
        if (
          media.url.startsWith("local-media:") &&
          !newFiles.some((f) => `local-media:${f.id}` === media.url) &&
          !(await db.files.get(media.url.slice(12)))
        )
          throw new Error(
            `Missing attachment: ${media.title}. Import a complete JSON backup instead.`,
          );
      }
      const fileName = `family-archive-${crypto.randomUUID()}.json`;
      await db.snapshots.add({
        fileName,
        archive: current.archive,
        createdAt: archive.updatedAt,
        sizeBytes: new TextEncoder().encode(JSON.stringify(current.archive))
          .length,
      });
      const older = await db.snapshots
        .orderBy("createdAt")
        .reverse()
        .offset(100)
        .primaryKeys();
      await db.snapshots.bulkDelete(older);
      if (newFiles.length) await db.files.bulkPut(newFiles);
      const snapshots = await db.snapshots.toArray();
      const referenced = new Set(
        [archive, ...snapshots.map((s) => s.archive)]
          .flatMap((a) => a.media.map((m) => m.url))
          .filter((u) => u.startsWith("local-media:"))
          .map((u) => u.slice(12)),
      );
      const unused = (await db.files.toCollection().primaryKeys()).filter(
        (id) => !referenced.has(id),
      );
      await db.files.bulkDelete(unused);
      await db.archives.put({ id: "primary", archive, hash });
      if (importedDrafts)
        for (const draft of importedDrafts) {
          const existing = await db.interviews.get(draft.id);
          if (existing?.updatedAt === draft.updatedAt) continue;
          await db.interviews.add({
            ...draft,
            id: existing ? crypto.randomUUID() : draft.id,
          });
        }
    },
  );
  return archive;
}
export async function listBackups(): Promise<BackupSnapshot[]> {
  return (await db.snapshots.orderBy("createdAt").reverse().toArray()).map(
    ({ archive, ...metadata }) => metadata,
  );
}
export async function restoreBackup(fileName: string) {
  const snapshot = await db.snapshots.get(fileName);
  if (!snapshot) throw new Error("This backup is no longer available.");
  const current = await readArchive();
  return saveArchive(snapshot.archive, current.archive.updatedAt);
}
const objectUrls = new Map<string, string>();
export async function prepareMediaUrls() {
  for (const file of await db.files.toArray()) {
    const key = `local-media:${file.id}`;
    if (!objectUrls.has(key))
      objectUrls.set(key, URL.createObjectURL(file.blob));
  }
}
export function mediaUrl(url: string) {
  return (
    objectUrls.get(url) ||
    (url.startsWith("data:") || url.startsWith("blob:") ? url : "")
  );
}
export async function mutateArchive(
  entity: string,
  action: string,
  value?: Person | Story | LifeEvent | { displayName: string },
  id?: string,
  expectedVersion?: string,
) {
  const { archive } = await readArchive();
  if (expectedVersion && expectedVersion !== archive.updatedAt)
    throw new Error(
      "This archive changed in another tab. Please reload it first.",
    );
  if (entity === "settings") {
    archive.owner.displayName = (
      value as { displayName: string }
    ).displayName.trim();
  } else if (action === "delete") {
    if (entity === "person") {
      if (
        archive.stories.some((s) => s.personId === id) ||
        archive.events.some((e) => e.personId === id)
      )
        throw new Error(
          "Remove or reassign their memories and milestones before removing this person.",
        );
      archive.media = archive.media.map((m) =>
        m.photo
          ? {
              ...m,
              photo: {
                ...m.photo,
                people: m.photo.people.filter((t) => t.personId !== id),
              },
            }
          : m,
      );
      archive.people = archive.people
        .filter((p) => p.id !== id)
        .map((p) => ({
          ...p,
          parentIds: p.parentIds.filter((x) => x !== id),
          spouseIds: p.spouseIds.filter((x) => x !== id),
          childIds: p.childIds.filter((x) => x !== id),
        }));
    } else if (entity === "story") {
      archive.stories = archive.stories.filter((s) => s.id !== id);
      const retainedMedia = new Set(archive.stories.flatMap((s) => s.mediaIds));
      const retainedSources = new Set([
        ...archive.stories.flatMap((s) => s.sourceIds),
        ...archive.events.flatMap((e) => e.sourceIds),
      ]);
      archive.media = archive.media.filter((m) => retainedMedia.has(m.id));
      archive.sources = archive.sources.filter((s) =>
        retainedSources.has(s.id),
      );
    } else if (entity === "event")
      archive.events = archive.events.filter((e) => e.id !== id);
  } else if (action === "save") {
    if (entity === "person") {
      const person = value as Person;
      const old = archive.people.find((p) => p.id === person.id);
      archive.people = [
        ...archive.people.filter((p) => p.id !== person.id),
        {
          ...person,
          storyIds: old?.storyIds || [],
          eventIds: old?.eventIds || [],
        },
      ];
      archive.people = archive.people.map((p) =>
        p.id === person.id
          ? p
          : {
              ...p,
              parentIds: [
                ...p.parentIds.filter((x) => x !== person.id),
                ...(person.childIds.includes(p.id) ? [person.id] : []),
              ],
              childIds: [
                ...p.childIds.filter((x) => x !== person.id),
                ...(person.parentIds.includes(p.id) ? [person.id] : []),
              ],
              spouseIds: [
                ...p.spouseIds.filter((x) => x !== person.id),
                ...(person.spouseIds.includes(p.id) ? [person.id] : []),
              ],
            },
      );
    } else if (entity === "story") {
      const story = value as Story;
      archive.stories = [
        ...archive.stories.filter((s) => s.id !== story.id),
        story,
      ];
    } else if (entity === "event") {
      const event = value as LifeEvent;
      archive.events = [
        ...archive.events.filter((e) => e.id !== event.id),
        event,
      ];
    }
  }
  archive.people = archive.people.map((p) => ({
    ...p,
    storyIds: archive.stories
      .filter((s) => s.personId === p.id)
      .map((s) => s.id),
    eventIds: archive.events
      .filter((e) => e.personId === p.id)
      .map((e) => e.id),
  }));
  archive.tags = [...new Set(archive.stories.flatMap((s) => s.tags))].sort();
  const visit = (id: string, path: Set<string>): boolean => {
    if (path.has(id)) return true;
    return (archive.people.find((p) => p.id === id)?.parentIds || []).some(
      (next) => visit(next, new Set(path).add(id)),
    );
  };
  if (archive.people.some((p) => visit(p.id, new Set())))
    throw new Error(
      "These parent relationships would create a family tree loop.",
    );
  return saveArchive(archive, expectedVersion);
}
export async function saveMemory(form: FormData, transcript?: MediaTranscript) {
  const { archive } = await readArchive();
  const person = archive.people.find((p) => p.id === form.get("personId"));
  if (!person) throw new Error("Please choose a family member.");
  const file = form.get("file");
  const title = String(form.get("title") || "").trim();
  let narrative = String(form.get("narrative") || "").trim();
  if (!title) throw new Error("Please give this memory a title.");
  const files: LocalMedia[] = [];
  const mediaIds: string[] = [];
  let sourceUrl: string | undefined;
  if (file instanceof File && file.size) {
    if (file.size > 25 * 1024 * 1024)
      throw new Error("Please choose an attachment smaller than 25 MB.");
    const fileId = crypto.randomUUID();
    sourceUrl = `local-media:${fileId}`;
    files.push({ id: fileId, blob: file, name: file.name });
    const mediaId = crypto.randomUUID();
    mediaIds.push(mediaId);
    archive.media.push({
      id: mediaId,
      title: file.name,
      type: file.type.startsWith("image/")
        ? "photo"
        : file.type.startsWith("audio/")
          ? "audio"
          : file.type.startsWith("video/")
            ? "video"
            : "document",
      url: sourceUrl,
      capturedAt: new Date().toISOString(),
      ...(transcript ? { transcript } : {}),
    });
    if (
      !narrative &&
      (/\.(txt|md|csv)$/i.test(file.name) || file.type.startsWith("text/"))
    )
      narrative = (await file.text()).slice(0, 100000);
    if (!narrative)
      narrative = `Attachment preserved: ${file.name}. Add a description or transcript to make its contents searchable.`;
  }
  if (!narrative) throw new Error("Write a story or add an attachment first.");
  const storyId = crypto.randomUUID();
  const sourceId = crypto.randomUUID();
  const now = new Date().toISOString();
  const tags = [
    ...new Set(
      String(form.get("tags") || "")
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/^#/, ""))
        .filter(Boolean),
    ),
  ];
  const story: Story = {
    id: storyId,
    personId: person.id,
    title,
    narrative,
    narratorName:
      String(form.get("narratorName") || "").trim() || person.givenName,
    capturedAt: now,
    tags,
    privacy: form.get("privacy") === "private" ? "private" : "family",
    mediaIds,
    sourceIds: [sourceId],
  };
  archive.stories.push(story);
  archive.sources.push({
    id: sourceId,
    title,
    url: sourceUrl,
    recordedAt: now,
    recordedBy: story.narratorName,
  });
  person.storyIds.push(storyId);
  archive.tags = [...new Set([...archive.tags, ...tags])];
  await saveArchive(archive, undefined, files);
  return story;
}
export async function blobToDataUrl(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:${blob.type.split(";")[0] || "application/octet-stream"};base64,${btoa(binary)}`;
}
export async function exportJson() {
  const { archive } = await readArchive();
  const urls = new Map<string, string>();
  for (const media of archive.media) {
    if (media.url.startsWith("local-media:")) {
      const file = await db.files.get(media.url.slice(12));
      if (!file) throw new Error(`Missing attachment: ${media.title}`);
      urls.set(media.url, await blobToDataUrl(file.blob));
    }
  }
  return JSON.stringify(
    {
      ...archive,
      media: archive.media.map((m) => ({
        ...m,
        url: urls.get(m.url) || m.url,
      })),
      sources: archive.sources.map((s) => ({
        ...s,
        url: s.url ? urls.get(s.url) || s.url : undefined,
      })),
    },
    null,
    2,
  );
}
export async function importArchive(
  input: FamilyArchive,
  importedDrafts?: InterviewDraft[],
) {
  const check = validateArchive(input);
  if (!check.isValid) throw new Error(check.errors.slice(0, 3).join(" "));
  const archive = structuredClone(input);
  const replacements = new Map<string, string>();
  const files: LocalMedia[] = [];
  for (const media of archive.media) {
    if (media.url.startsWith("data:")) {
      const match = media.url.match(/^data:([^;]+);base64,([\s\S]*)$/);
      if (!match) throw new Error("Invalid embedded attachment.");
      const bytes = Uint8Array.from(atob(match[2]), (c) => c.charCodeAt(0));
      if (bytes.length > 25 * 1024 * 1024)
        throw new Error("An attachment exceeds 25 MB.");
      const id = crypto.randomUUID();
      const url = `local-media:${id}`;
      files.push({
        id,
        blob: new Blob([bytes], { type: match[1] }),
        name: media.title,
      });
      replacements.set(media.url, url);
      media.url = url;
    }
  }
  archive.sources = archive.sources.map((s) => ({
    ...s,
    url: s.url ? replacements.get(s.url) || s.url : undefined,
  }));
  const current = await readArchive();
  return saveArchive(archive, current.archive.updatedAt, files, importedDrafts);
}
export function exportCsv(archive: FamilyArchive) {
  const cell = (v: string) => {
    const safe = /^[=+@-]/.test(v) ? `'${v}` : v;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [
    ["type", "id", "person", "title", "text", "date", "tags"],
    ...archive.people.map((p) => [
      "person",
      p.id,
      "",
      `${p.givenName} ${p.familyName}`,
      p.biography || "",
      p.birthDate || "",
      "",
    ]),
    ...archive.stories.map((s) => [
      "story",
      s.id,
      s.personId,
      s.title,
      s.narrative,
      s.capturedAt,
      s.tags.join("; "),
    ]),
    ...archive.events.map((e) => [
      "event",
      e.id,
      e.personId,
      e.type,
      e.description,
      e.date || "",
      "",
    ]),
  ];
  return "\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
export function downloadFile(
  content: string,
  name: string,
  type = "application/json",
) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
