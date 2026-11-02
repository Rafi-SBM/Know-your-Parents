import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  BackupSnapshot,
  FamilyArchive,
  IntegrityRecord,
  ValidationResult,
} from "@/lib/archive-types";
import {
  CURRENT_SCHEMA_VERSION,
  createDefaultArchive,
  validateArchive,
} from "@/lib/archive-schema";

function getStorageBaseDir(): string {
  if (process.env.VERCEL || process.env.NODE_ENV === "production") {
    return path.join(os.tmpdir(), "know-your-parents-data");
  }
  return path.join(process.cwd(), "data");
}

const DATA_DIR = getStorageBaseDir();
const BACKUP_DIR = path.join(DATA_DIR, "backups");
const ARCHIVE_FILE = path.join(DATA_DIR, "family-archive.json");
const INTEGRITY_FILE = path.join(DATA_DIR, "integrity.json");
const BACKUP_FILE_PREFIX = "family-archive-";
const BACKUP_FILE_SUFFIX = ".json";

interface SaveResult {
  archive: FamilyArchive;
  validation: ValidationResult;
  integrity: IntegrityRecord;
}

export interface ArchiveReadResult {
  archive: FamilyArchive;
  integrity: IntegrityRecord | null;
  integrityCheckPassed: boolean;
}

// In-memory cache fallback for serverless execution
let memoryIntegrityCache: IntegrityRecord | null = null;

export async function ensureStorageReady(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(BACKUP_DIR, { recursive: true });
  } catch (err) {
    console.warn("Could not create storage directories on disk, falling back to memory storage.", err);
  }
}

function computeSha256(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

async function readIntegrityRecord(): Promise<IntegrityRecord | null> {
  try {
    const raw = await fs.readFile(INTEGRITY_FILE, "utf8");
    return JSON.parse(raw) as IntegrityRecord;
  } catch {
    return memoryIntegrityCache;
  }
}

async function writeIntegrityRecord(
  archiveContent: string
): Promise<IntegrityRecord> {
  const integrity: IntegrityRecord = {
    archiveHash: computeSha256(archiveContent),
    algorithm: "sha256",
    generatedAt: new Date().toISOString(),
  };

  try {
    await fs.writeFile(INTEGRITY_FILE, JSON.stringify(integrity, null, 2), "utf8");
  } catch {
    memoryIntegrityCache = integrity;
  }

  return integrity;
}

async function writeArchiveAtomically(serializedArchive: string): Promise<void> {
  try {
    const tmpFile = `${ARCHIVE_FILE}.tmp`;
    await fs.writeFile(tmpFile, serializedArchive, "utf8");
    await fs.rename(tmpFile, ARCHIVE_FILE);
  } catch {
  }
}

async function createBackup(serializedArchive: string): Promise<void> {
  try {
    const timestamp = new Date().toISOString().replaceAll(":", "-");
    const backupFile = path.join(
      BACKUP_DIR,
      `${BACKUP_FILE_PREFIX}${timestamp}${BACKUP_FILE_SUFFIX}`
    );

    await fs.writeFile(backupFile, serializedArchive, "utf8");
    await pruneBackups(100);
  } catch {
    // Ignore backup write failures in read-only environments
  }
}

async function pruneBackups(maxBackups: number): Promise<void> {
  try {
    const names = await fs.readdir(BACKUP_DIR);
    const backups = names
      .filter(
        (name) =>
          name.startsWith(BACKUP_FILE_PREFIX) && name.endsWith(BACKUP_FILE_SUFFIX)
      )
      .sort();

    if (backups.length <= maxBackups) {
      return;
    }

    const toRemove = backups.slice(0, backups.length - maxBackups);
    await Promise.all(
      toRemove.map((fileName) => fs.unlink(path.join(BACKUP_DIR, fileName)))
    );
  } catch {
    // Ignore prune failures
  }
}

function isValidBackupFileName(fileName: string): boolean {
  return (
    fileName.startsWith(BACKUP_FILE_PREFIX) &&
    fileName.endsWith(BACKUP_FILE_SUFFIX) &&
    !fileName.includes("/") &&
    !fileName.includes("\\")
  );
}

function csvCell(input: string | number | undefined): string {
  if (input === undefined) {
    return "";
  }

  const normalized = String(input).replaceAll("\n", " ").trim();
  if (normalized.includes(",") || normalized.includes('"')) {
    return `"${normalized.replaceAll('"', '""')}"`;
  }

  return normalized;
}

function csvRow(values: Array<string | number | undefined>): string {
  return values.map((value) => csvCell(value)).join(",");
}

async function initializeArchive(): Promise<SaveResult> {
  const defaultArchive = createDefaultArchive();
  const serialized = JSON.stringify(defaultArchive, null, 2);

  await writeArchiveAtomically(serialized);
  await createBackup(serialized);
  const integrity = await writeIntegrityRecord(serialized);

  memoryIntegrityCache = integrity;

  return {
    archive: defaultArchive,
    validation: { isValid: true, errors: [] },
    integrity,
  };
}

export async function readArchive(): Promise<ArchiveReadResult> {
  await ensureStorageReady();

  try {
    const raw = await fs.readFile(ARCHIVE_FILE, "utf8");
    const archive = JSON.parse(raw) as FamilyArchive;
    const integrity = await readIntegrityRecord();

    const integrityCheckPassed =
      integrity?.algorithm === "sha256"
        ? integrity.archiveHash === computeSha256(raw)
        : false;

    memoryIntegrityCache = integrity;

    return {
      archive,
      integrity,
      integrityCheckPassed,
    };
  } catch {
    const result = await initializeArchive();
    return {
      archive: result.archive,
      integrity: result.integrity,
      integrityCheckPassed: true,
    };
  }
}

export async function saveArchive(archiveInput: FamilyArchive): Promise<SaveResult> {
  await ensureStorageReady();

  const archive: FamilyArchive = {
    ...archiveInput,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  };

  const validation = validateArchive(archive);
  if (!validation.isValid) {
    return {
      archive,
      validation,
      integrity: {
        archiveHash: "",
        algorithm: "sha256",
        generatedAt: new Date().toISOString(),
      },
    };
  }

  const serialized = JSON.stringify(archive, null, 2);

  await writeArchiveAtomically(serialized);
  await createBackup(serialized);
  const integrity = await writeIntegrityRecord(serialized);
  memoryIntegrityCache = integrity;

  return {
    archive,
    validation,
    integrity,
  };
}

export async function exportArchiveAsJson(): Promise<string> {
  const { archive } = await readArchive();
  return JSON.stringify(archive, null, 2);
}

export async function exportArchiveAsCsv(): Promise<string> {
  const { archive } = await readArchive();
  const rows: string[] = [
    csvRow([
      "section",
      "id",
      "personId",
      "name",
      "date",
      "place",
      "title",
      "value",
      "notes",
      "tags",
      "privacy",
      "url",
    ]),
  ];

  for (const person of archive.people) {
    rows.push(
      csvRow([
        "person",
        person.id,
        person.id,
        `${person.givenName} ${person.familyName}`,
        person.birthDate,
        person.birthPlace,
        person.relationshipToYou,
        person.isLiving ? "living" : "deceased",
        person.biography,
        undefined,
        undefined,
        person.photoUrl,
      ])
    );
  }

  for (const story of archive.stories) {
    rows.push(
      csvRow([
        "story",
        story.id,
        story.personId,
        undefined,
        story.capturedAt,
        undefined,
        story.title,
        story.narrative,
        story.narratorName,
        story.tags.join("|"),
        story.privacy,
        undefined,
      ])
    );
  }

  for (const event of archive.events) {
    rows.push(
      csvRow([
        "event",
        event.id,
        event.personId,
        undefined,
        event.date,
        event.place,
        event.type,
        event.description,
        event.sourceIds.join("|"),
        undefined,
        undefined,
        undefined,
      ])
    );
  }

  for (const mediaItem of archive.media) {
    rows.push(
      csvRow([
        "media",
        mediaItem.id,
        undefined,
        undefined,
        mediaItem.capturedAt,
        undefined,
        mediaItem.title,
        mediaItem.type,
        mediaItem.notes,
        undefined,
        undefined,
        mediaItem.url,
      ])
    );
  }

  for (const source of archive.sources) {
    rows.push(
      csvRow([
        "source",
        source.id,
        undefined,
        source.recordedBy,
        source.recordedAt,
        undefined,
        source.title,
        source.description,
        undefined,
        undefined,
        undefined,
        source.url,
      ])
    );
  }

  return rows.join("\n");
}

export async function listBackups(): Promise<BackupSnapshot[]> {
  await ensureStorageReady();

  try {
    const names = await fs.readdir(BACKUP_DIR);
    const backupNames = names.filter(
      (name) =>
        name.startsWith(BACKUP_FILE_PREFIX) && name.endsWith(BACKUP_FILE_SUFFIX)
    );

    const snapshots = await Promise.all(
      backupNames.map(async (fileName) => {
        const filePath = path.join(BACKUP_DIR, fileName);
        const stat = await fs.stat(filePath);

        return {
          fileName,
          createdAt: stat.mtime.toISOString(),
          sizeBytes: stat.size,
        } satisfies BackupSnapshot;
      })
    );

    return snapshots.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function restoreArchiveFromBackup(
  fileName: string
): Promise<SaveResult> {
  await ensureStorageReady();

  if (!isValidBackupFileName(fileName)) {
    throw new Error("Invalid backup filename.");
  }

  const filePath = path.join(BACKUP_DIR, fileName);
  const raw = await fs.readFile(filePath, "utf8");
  const archive = JSON.parse(raw) as FamilyArchive;

  return saveArchive(archive);
}
