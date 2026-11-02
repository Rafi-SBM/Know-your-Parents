import { promises as fs } from "node:fs";
import path from "node:path";

import { saveArchive } from "@/lib/archive-storage";
import { FamilyArchive, MediaAsset, SourceCitation, Story } from "@/lib/archive-types";
import {
  CommitIngestionInput,
  CommitIngestionResult,
  IngestionChunk,
  IngestionModality,
  IngestionPreview,
  PreviewArchiveInput,
} from "@/lib/ingestion-types";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_TEXT_PREVIEW_LENGTH = 24_000;
const MAX_CHUNKS = 8;

const tagRules: Array<{ tag: string; pattern: RegExp }> = [
  { tag: "childhood", pattern: /\bchildhood|school|play|village|growing up\b/i },
  { tag: "migration", pattern: /\bmoved|migration|relocated|journey|settled\b/i },
  { tag: "education", pattern: /\bschool|college|teacher|exam|study|studied\b/i },
  { tag: "career", pattern: /\bwork|job|office|business|career|factory\b/i },
  { tag: "marriage", pattern: /\bmarriage|wedding|married|spouse|husband|wife\b/i },
  { tag: "military", pattern: /\bwar|army|military|service|regiment\b/i },
  { tag: "faith", pattern: /\bfaith|prayer|temple|mosque|church|ritual\b/i },
  { tag: "health", pattern: /\bhealth|illness|hospital|doctor|recovery\b/i },
  { tag: "family", pattern: /\bfamily|mother|father|parent|grandmother|grandfather\b/i },
  { tag: "celebration", pattern: /\bfestival|celebration|birthday|holiday|ceremony\b/i },
  { tag: "loss", pattern: /\bloss|death|grief|funeral|mourning\b/i },
  { tag: "resilience", pattern: /\bstruggle|hardship|sacrifice|resilience|survived\b/i },
  { tag: "food", pattern: /\bcook|recipe|meal|kitchen|food\b/i },
  { tag: "travel", pattern: /\btravel|trip|train|bus|flight|road\b/i },
];

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
}

function normalizeWhitespace(input: string): string {
  return input.replace(/\r\n/g, "\n").replace(/\t/g, " ").replace(/[ ]{2,}/g, " ").trim();
}

function truncate(input: string, maxLength: number): string {
  if (input.length <= maxLength) {
    return input;
  }

  return `${input.slice(0, maxLength).trimEnd()}...`;
}

function detectModality(fileName: string, mimeType: string): {
  modality: IngestionModality;
  mediaType: "photo" | "audio" | "video" | "document";
} {
  const lower = fileName.toLowerCase();

  if (
    mimeType.startsWith("text/") ||
    [".txt", ".md", ".csv", ".srt", ".vtt", ".log", ".json"].some((ext) =>
      lower.endsWith(ext)
    )
  ) {
    if (lower.endsWith(".srt") || lower.endsWith(".vtt")) {
      return { modality: "transcript", mediaType: "document" };
    }

    return { modality: "text", mediaType: "document" };
  }

  if (mimeType.startsWith("image/")) {
    return { modality: "image", mediaType: "photo" };
  }

  if (mimeType.startsWith("audio/")) {
    return { modality: "audio", mediaType: "audio" };
  }

  if (mimeType.startsWith("video/")) {
    return { modality: "video", mediaType: "video" };
  }

  if (mimeType.includes("pdf") || lower.endsWith(".pdf")) {
    return { modality: "document", mediaType: "document" };
  }

  return { modality: "unknown", mediaType: "document" };
}

function collectJsonText(value: unknown, results: string[], depth = 0): void {
  if (depth > 5 || results.length > 120) {
    return;
  }

  if (typeof value === "string") {
    const normalized = normalizeWhitespace(value);
    if (normalized.length >= 24) {
      results.push(normalized);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry) => collectJsonText(entry, results, depth + 1));
    return;
  }

  if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      if (
        typeof entry === "string" &&
        /text|transcript|content|narrative|description|caption|summary/i.test(key)
      ) {
        collectJsonText(entry, results, depth + 1);
      } else {
        collectJsonText(entry, results, depth + 1);
      }
    }
  }
}

function extractTextContent(
  fileName: string,
  mimeType: string,
  bytes: Uint8Array
): { text: string; warnings: string[] } {
  const warnings: string[] = [];
  const lower = fileName.toLowerCase();

  const isTextLike =
    mimeType.startsWith("text/") ||
    [".txt", ".md", ".csv", ".srt", ".vtt", ".log", ".json"].some((ext) =>
      lower.endsWith(ext)
    );

  if (!isTextLike) {
    if (mimeType.startsWith("audio/")) {
      warnings.push(
        "Audio upload stored successfully. Connect faster-whisper later to transcribe it automatically."
      );
    } else if (mimeType.startsWith("image/") || mimeType.includes("pdf")) {
      warnings.push(
        "Document or image upload stored successfully. Connect OCR later to extract text automatically."
      );
    } else {
      warnings.push(
        "This file type is stored as source material, but text extraction is not available yet in the local TypeScript pipeline."
      );
    }

    return { text: "", warnings };
  }

  const raw = Buffer.from(bytes).toString("utf8");

  if (lower.endsWith(".json")) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      const collected: string[] = [];
      collectJsonText(parsed, collected);
      if (collected.length === 0) {
        warnings.push(
          "JSON file was readable, but no transcript-like fields were found. Add keys like text, transcript, narrative, or description for better extraction."
        );
        return { text: "", warnings };
      }

      return {
        text: truncate(normalizeWhitespace(collected.join("\n\n")), MAX_TEXT_PREVIEW_LENGTH),
        warnings,
      };
    } catch {
      warnings.push("JSON parsing failed, so the file was treated as plain text.");
    }
  }

  return {
    text: truncate(normalizeWhitespace(raw), MAX_TEXT_PREVIEW_LENGTH),
    warnings,
  };
}

function sentencePreview(text: string): string {
  if (!text.trim()) {
    return "No transcript text extracted yet. This source is stored and ready for a future OCR or transcription step.";
  }

  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  if (sentences.length === 0) {
    return truncate(text, 280);
  }

  return truncate(sentences.slice(0, 2).join(" "), 320);
}

function buildChunks(text: string): IngestionChunk[] {
  if (!text.trim()) {
    return [];
  }

  const paragraphs = text
    .split(/\n{2,}/)
    .map((part) => normalizeWhitespace(part))
    .filter((part) => part.length > 0);

  const chunks: IngestionChunk[] = [];
  let buffer = "";

  for (const paragraph of paragraphs) {
    if ((buffer + "\n\n" + paragraph).length > 540 && buffer.trim()) {
      chunks.push({
        index: chunks.length,
        text: buffer.trim(),
        characterCount: buffer.trim().length,
      });
      buffer = paragraph;
    } else {
      buffer = buffer ? `${buffer}\n\n${paragraph}` : paragraph;
    }

    if (chunks.length >= MAX_CHUNKS) {
      break;
    }
  }

  if (buffer.trim() && chunks.length < MAX_CHUNKS) {
    chunks.push({
      index: chunks.length,
      text: buffer.trim(),
      characterCount: buffer.trim().length,
    });
  }

  if (chunks.length === 0 && text.trim()) {
    chunks.push({
      index: 0,
      text: truncate(text, 540),
      characterCount: truncate(text, 540).length,
    });
  }

  return chunks;
}

function inferYears(text: string): string[] {
  const matches = text.match(/\b(18|19|20)\d{2}\b/g) ?? [];
  return [...new Set(matches)].slice(0, 6);
}

function inferTags(text: string): string[] {
  const matches = tagRules
    .filter(({ pattern }) => pattern.test(text))
    .map(({ tag }) => tag);

  return matches.slice(0, 6);
}

function inferTitle(
  originalFileName: string,
  overrideTitle: string | undefined,
  text: string
): string {
  if (overrideTitle?.trim()) {
    return overrideTitle.trim();
  }

  const firstSentence = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .find((sentence) => sentence.length >= 12);

  if (firstSentence) {
    return truncate(firstSentence, 72);
  }

  return originalFileName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
}

export async function ensureUploadStorageReady(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function createIngestionPreview(
  file: File,
  input: PreviewArchiveInput
): Promise<IngestionPreview> {
  await ensureUploadStorageReady();

  const uploadToken = createId("upload");
  const cleanedName = sanitizeFileName(file.name || "source");
  const storedFileName = `${uploadToken}-${cleanedName}`;
  const storagePath = path.join(UPLOAD_DIR, storedFileName);
  const bytes = new Uint8Array(await file.arrayBuffer());

  await fs.writeFile(storagePath, bytes);

  const mimeType = file.type || "application/octet-stream";
  const { modality, mediaType } = detectModality(file.name, mimeType);
  const extracted = extractTextContent(file.name, mimeType, bytes);
  const text = extracted.text;
  const chunks = buildChunks(text);
  const summary = sentencePreview(text);
  const years = inferYears(text);
  const tags = inferTags(text);
  const places = [...new Set(text.match(/\b(?:in|from|at)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/g) ?? [])]
    .map((entry) => entry.replace(/^(in|from|at)\s+/i, "").trim())
    .slice(0, 4);
  const sourceTitle = inferTitle(file.name, input.title, text);
  const warnings = [...extracted.warnings];

  if (!text.trim()) {
    warnings.push(
      "No text preview was extracted, but the source has been persisted locally for future OCR or transcription processing."
    );
  }

  if (chunks.length > 0 && chunks.length >= MAX_CHUNKS) {
    warnings.push("Preview is truncated to the first chunk set to keep the local pipeline fast.");
  }

  return {
    uploadToken,
    originalFileName: file.name,
    storedFileName,
    mimeType,
    modality,
    mediaType,
    sourceUrl: `local://uploads/${storedFileName}`,
    sourceTitle,
    textLength: text.length,
    extractedText: text,
    summary,
    suggestedStoryTitle: sourceTitle,
    suggestedTags: tags,
    inferredYears: years,
    suggestedPlaces: places,
    warnings,
    chunks,
    createdAt: new Date().toISOString(),
    extractionMethod: "typescript-local",
    normalizationMethod: "heuristic",
    processingStages: [
      `persisted:${storedFileName}`,
      "extract:typescript-local",
      "normalize:heuristic",
      `chunk:${chunks.length}`,
    ],
  };
}

function dedupe(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

export async function commitIngestionToArchive(
  archive: FamilyArchive,
  input: CommitIngestionInput
): Promise<CommitIngestionResult> {
  const person = archive.people.find((entry) => entry.id === input.personId);
  if (!person) {
    throw new Error("Selected person was not found in the archive.");
  }

  const mediaId = createId("media");
  const sourceId = createId("source");
  const storyId = createId("story");
  const title = input.title?.trim() || input.preview.suggestedStoryTitle;

  const source: SourceCitation = {
    id: sourceId,
    title: input.preview.sourceTitle,
    url: input.preview.sourceUrl,
    description: [
      `Ingested from ${input.preview.originalFileName}`,
      input.preview.modality !== "unknown" ? `modality: ${input.preview.modality}` : undefined,
    ]
      .filter(Boolean)
      .join(" | "),
    recordedAt: input.preview.createdAt,
    recordedBy: input.narratorName?.trim() || "Local ingestion pipeline",
  };

  const media: MediaAsset = {
    id: mediaId,
    title: input.preview.originalFileName,
    type: input.preview.mediaType,
    url: input.preview.sourceUrl,
    capturedAt: input.preview.createdAt,
    notes: input.preview.summary,
  };

  const storyBody = input.preview.extractedText.trim()
    ? input.preview.extractedText.trim()
    : `${input.preview.summary}\n\nSource file: ${input.preview.originalFileName}`;

  const story: Story = {
    id: storyId,
    personId: input.personId,
    title,
    narrative: storyBody,
    narratorName: input.narratorName?.trim() || undefined,
    capturedAt: new Date().toISOString(),
    tags: dedupe(input.preview.suggestedTags),
    privacy: input.privacy,
    mediaIds: [mediaId],
    sourceIds: [sourceId],
  };

  const updatedArchive: FamilyArchive = {
    ...archive,
    people: archive.people.map((entry) =>
      entry.id === person.id
        ? {
            ...entry,
            storyIds: dedupe([...entry.storyIds, storyId]),
          }
        : entry
    ),
    stories: [...archive.stories, story],
    media: [...archive.media, media],
    sources: [...archive.sources, source],
    tags: dedupe([...archive.tags, ...story.tags]),
  };

  const result = await saveArchive(updatedArchive);

  return {
    archive: result.archive,
    validation: result.validation,
    storyId,
    sourceId,
    mediaId,
  };
}
