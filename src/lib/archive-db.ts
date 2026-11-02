import Dexie, { type Table } from "dexie";
import {
  FamilyArchive,
  LifeEvent,
  MediaAsset,
  Person,
  SourceCitation,
  Story,
} from "@/lib/archive-types";

export class FamilyArchiveDatabase extends Dexie {
  people!: Table<Person, string>;
  stories!: Table<Story, string>;
  events!: Table<LifeEvent, string>;
  media!: Table<MediaAsset, string>;
  sources!: Table<SourceCitation, string>;

  constructor() {
    super("KnowYourParentsArchiveDB");
    this.version(1).stores({
      people: "id, givenName, familyName, relationshipToYou",
      stories: "id, personId, title, capturedAt, privacy",
      events: "id, personId, type, date",
      media: "id, title, type, capturedAt",
      sources: "id, title, recordedAt",
    });
  }
}

export const db = new FamilyArchiveDatabase();

export async function initArchiveDatabase(): Promise<FamilyArchive> {
  // An empty first-run archive is valid. Records are created only from user
  // capture, import, or ingestion flows.
  return getFullArchiveFromDatabase();
}

export async function getFullArchiveFromDatabase(): Promise<FamilyArchive> {
  const people = await db.people.toArray();
  const stories = await db.stories.toArray();
  const events = await db.events.toArray();
  const media = await db.media.toArray();
  const sources = await db.sources.toArray();

  const allTags = Array.from(new Set(stories.flatMap((s) => s.tags)));

  return {
    schemaVersion: 1,
    archiveId: "browser-indexeddb-archive",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    owner: { id: "owner-primary", displayName: "Your family archive" },
    settings: { defaultStoryPrivacy: "family" },
    people,
    stories,
    events,
    media,
    sources,
    tags: allTags,
  };
}

export async function savePersonToDatabase(person: Person): Promise<void> {
  await db.people.put(person);
}

export async function saveStoryToDatabase(story: Story): Promise<void> {
  await db.stories.put(story);
}

// W3C File System Access API helper to save directly to local folder on user disk
export async function syncArchiveToLocalDirectory(archive: FamilyArchive): Promise<boolean> {
  if (typeof window === "undefined" || !("showDirectoryPicker" in window)) {
    return false;
  }

  try {
    // @ts-expect-error W3C File System Access API
    const dirHandle = await window.showDirectoryPicker({
      mode: "readwrite",
      startIn: "documents",
    });

    const fileHandle = await dirHandle.getFileHandle("family-archive-export.json", { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify(archive, null, 2));
    await writable.close();

    return true;
  } catch (err) {
    console.warn("User canceled or directory access failed", err);
    return false;
  }
}
