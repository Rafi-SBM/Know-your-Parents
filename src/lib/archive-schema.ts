import { validPhotoDate } from "./photo-date";
import { z } from "zod";
import { FamilyArchive, ValidationResult } from "@/lib/archive-types";

export const CURRENT_SCHEMA_VERSION = 1;

export function createDefaultArchive(): FamilyArchive {
  const now = new Date().toISOString();

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    archiveId: "family-archive-primary",
    createdAt: now,
    updatedAt: now,
    owner: {
      id: "owner-primary",
      displayName: "Your family archive",
    },
    settings: {
      defaultStoryPrivacy: "family",
    },
    people: [],
    stories: [],
    media: [],
    events: [],
    sources: [],
    tags: [],
  };
}

const id = z.string().trim().min(1).max(200);
const text = z.string().max(100000);
const date = z
  .string()
  .refine((v) => Number.isFinite(Date.parse(v)), "Invalid date");
const ids = z.array(id).max(10000);
const safeUrl = z
  .string()
  .max(40000000)
  .refine(
    (v) =>
      !v ||
      /^(local-media:[a-f0-9-]{36}$|data:(image\/(png|jpeg|webp|gif)|audio\/[a-z0-9.+-]+|video\/[a-z0-9.+-]+|application\/(octet-stream|pdf)|text\/(plain|markdown|csv));base64,)/i.test(
        v,
      ),
    "This archive contains a non-local attachment. Import a complete local JSON backup instead.",
  );
const archiveShape = z.object({
  schemaVersion: z.literal(1),
  archiveId: id,
  createdAt: date,
  updatedAt: date,
  owner: z.object({
    id,
    displayName: z.string().trim().min(1).max(200),
    email: z.string().email().optional(),
  }),
  settings: z.object({
    defaultStoryPrivacy: z.enum(["private", "family", "public"]),
  }),
  people: z
    .array(
      z.object({
        id,
        givenName: z.string().trim().min(1).max(100),
        familyName: z.string().max(100),
        preferredName: text.optional(),
        relationshipToYou: text.optional(),
        gender: text.optional(),
        isLiving: z.boolean(),
        consentToShare: z.boolean(),
        birthDate: date.optional(),
        deathDate: date.optional(),
        birthPlace: text.optional(),
        biography: text.optional(),
        photoUrl: safeUrl.optional(),
        notes: text.optional(),
        parentIds: ids,
        spouseIds: ids,
        childIds: ids,
        storyIds: ids,
        eventIds: ids,
      }),
    )
    .max(5000),
  stories: z
    .array(
      z.object({
        id,
        personId: id,
        favourites: z
          .array(
            z.object({
              id,
              quote: z.string().max(2000),
              note: z.string().max(2000).optional(),
              mediaId: id.optional(),
              start: z.number().finite().min(0).max(86400).optional(),
              end: z.number().finite().min(0).max(86400).optional(),
              createdAt: date,
            }),
          )
          .max(1000)
          .optional(),
        interview: z
          .object({ sessionId: id, topic: text, questionId: id })
          .optional(),
        title: z.string().trim().min(1).max(500),
        narrative: z.string().trim().min(1).max(100000),
        narratorName: text.optional(),
        capturedAt: date,
        tags: z.array(z.string().max(100)).max(100),
        privacy: z.enum(["private", "family", "public"]),
        mediaIds: ids,
        sourceIds: ids,
      }),
    )
    .max(10000),
  events: z
    .array(
      z.object({
        id,
        personId: id,
        type: z.enum([
          "birth",
          "education",
          "migration",
          "career",
          "marriage",
          "military",
          "achievement",
          "other",
          "death",
        ]),
        description: z.string().trim().min(1).max(10000),
        date: date.optional(),
        place: text.optional(),
        sourceIds: ids,
      }),
    )
    .max(10000),
  media: z
    .array(
      z.object({
        id,
        title: z.string().trim().min(1).max(500),
        type: z.enum(["photo", "audio", "video", "document"]),
        transcript: z
          .object({
            text: z.string().trim().min(1).max(100000),
            language: z.string().max(100),
            createdAt: date,
            segments: z
              .array(
                z.object({
                  id,
                  text: z.string().trim().min(1).max(10000),
                  start: z.number().finite().min(0).max(86400),
                  end: z.number().finite().min(0).max(86400).nullable(),
                }),
              )
              .max(10000),
          })
          .optional(),
        photo: z
          .object({
            takenAt: z
              .string()
              .refine(
                validPhotoDate,
                "Use a valid YYYY, YYYY-MM, or YYYY-MM-DD date.",
              )
              .optional(),
            approximate: z.boolean(),
            place: z.string().max(500).optional(),
            people: z
              .array(
                z.object({
                  personId: id,
                  x: z.number().min(0).max(1),
                  y: z.number().min(0).max(1),
                }),
              )
              .max(100),
          })
          .optional(),
        url: safeUrl,
        capturedAt: date.optional(),
        notes: text.optional(),
      }),
    )
    .max(10000),
  sources: z
    .array(
      z.object({
        id,
        title: z.string().trim().min(1).max(500),
        url: safeUrl.optional(),
        description: text.optional(),
        recordedAt: date,
        recordedBy: text.optional(),
      }),
    )
    .max(10000),
  tags: z.array(z.string().max(100)).max(10000),
});

export function validateArchive(archive: FamilyArchive): ValidationResult {
  const parsed = archiveShape.safeParse(archive);
  if (!parsed.success)
    return {
      isValid: false,
      errors: parsed.error.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`,
      ),
    };
  const errors: string[] = [];

  if (!archive.archiveId.trim()) {
    errors.push("archiveId is required.");
  }

  if (archive.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    errors.push(
      `schemaVersion ${archive.schemaVersion} is not supported. Expected ${CURRENT_SCHEMA_VERSION}.`,
    );
  }

  if (!archive.owner.displayName.trim()) {
    errors.push("owner.displayName is required.");
  }

  const personIds = new Set<string>();
  const storyIds = new Set<string>();
  const mediaIds = new Set<string>();
  const eventIds = new Set<string>();
  const sourceIds = new Set<string>();
  const favouriteIds = new Set<string>();

  for (const person of archive.people) {
    if (!person.id.trim()) {
      errors.push("Each person must have an id.");
    }

    if (personIds.has(person.id)) {
      errors.push(`Duplicate person id: ${person.id}`);
    }

    personIds.add(person.id);

    if (!person.givenName.trim()) {
      errors.push(`Person ${person.id} is missing givenName.`);
    }

    if (
      [...person.parentIds, ...person.spouseIds, ...person.childIds].includes(
        person.id,
      )
    )
      errors.push("A person cannot be related to themselves.");
    if (
      person.birthDate &&
      person.deathDate &&
      person.birthDate > person.deathDate
    )
      errors.push("Death date must follow birth date.");
  }

  for (const story of archive.stories) {
    if (!story.id.trim()) {
      errors.push("Each story must have an id.");
    }

    if (storyIds.has(story.id)) {
      errors.push(`Duplicate story id: ${story.id}`);
    }

    storyIds.add(story.id);
    for (const favourite of story.favourites || []) {
      if (favouriteIds.has(favourite.id))
        errors.push("Duplicate favourite moment id.");
      favouriteIds.add(favourite.id);
      if (!favourite.quote.trim() && !favourite.mediaId)
        errors.push("A favourite needs a quote or an audio clip.");
      if (favourite.mediaId) {
        const media = archive.media.find((m) => m.id === favourite.mediaId);
        if (
          !story.mediaIds.includes(favourite.mediaId) ||
          !media ||
          !["audio", "video"].includes(media.type) ||
          favourite.start === undefined ||
          favourite.end === undefined ||
          favourite.end <= favourite.start ||
          favourite.end - favourite.start > 180
        )
          errors.push(
            "A favourite clip must belong to its story and last up to three minutes.",
          );
      } else if (favourite.start !== undefined || favourite.end !== undefined)
        errors.push("A clip range needs a recording.");
    }

    if (!personIds.has(story.personId)) {
      errors.push(
        `Story ${story.id} references unknown personId ${story.personId}.`,
      );
    }

    if (!story.title.trim()) {
      errors.push(`Story ${story.id} is missing title.`);
    }

    if (!story.narrative.trim()) {
      errors.push(`Story ${story.id} is missing narrative.`);
    }
  }

  for (const mediaItem of archive.media) {
    if (!mediaItem.id.trim()) {
      errors.push("Each media record must have an id.");
    }

    if (mediaIds.has(mediaItem.id)) {
      errors.push(`Duplicate media id: ${mediaItem.id}`);
    }

    mediaIds.add(mediaItem.id);
    if (mediaItem.transcript) {
      if (!["audio", "video"].includes(mediaItem.type))
        errors.push("A timed transcript must belong to audio or video.");
      let previous = -1;
      const segmentIds = new Set<string>();
      for (const segment of mediaItem.transcript.segments) {
        if (
          segment.start < previous ||
          (segment.end !== null && segment.end <= segment.start) ||
          segmentIds.has(segment.id)
        )
          errors.push("Transcript timings or identifiers are invalid.");
        previous = segment.start;
        segmentIds.add(segment.id);
      }
    }
    if (mediaItem.photo) {
      if (mediaItem.type !== "photo")
        errors.push("Photo details must belong to a photograph.");
      for (const tag of mediaItem.photo.people)
        if (!personIds.has(tag.personId))
          errors.push(
            `Photo ${mediaItem.id} references unknown person ${tag.personId}.`,
          );
    }

    if (!mediaItem.title.trim()) {
      errors.push(`Media ${mediaItem.id} is missing title.`);
    }

    if (!mediaItem.url.trim()) {
      errors.push(`Media ${mediaItem.id} is missing url.`);
    }
  }

  for (const event of archive.events) {
    if (!event.id.trim()) {
      errors.push("Each life event must have an id.");
    }

    if (eventIds.has(event.id)) {
      errors.push(`Duplicate event id: ${event.id}`);
    }

    eventIds.add(event.id);

    if (!personIds.has(event.personId)) {
      errors.push(
        `Event ${event.id} references unknown personId ${event.personId}.`,
      );
    }

    if (!event.description.trim()) {
      errors.push(`Event ${event.id} is missing description.`);
    }
  }

  for (const source of archive.sources) {
    if (!source.id.trim()) {
      errors.push("Each source citation must have an id.");
    }

    if (sourceIds.has(source.id)) {
      errors.push(`Duplicate source id: ${source.id}`);
    }

    sourceIds.add(source.id);

    if (!source.title.trim()) {
      errors.push(`Source ${source.id} is missing title.`);
    }
  }

  for (const person of archive.people) {
    for (const parentId of person.parentIds) {
      if (!personIds.has(parentId)) {
        errors.push(
          `Person ${person.id} references unknown parentId ${parentId}.`,
        );
      }
    }

    for (const spouseId of person.spouseIds) {
      if (!personIds.has(spouseId)) {
        errors.push(
          `Person ${person.id} references unknown spouseId ${spouseId}.`,
        );
      }
    }

    for (const childId of person.childIds) {
      if (!personIds.has(childId)) {
        errors.push(
          `Person ${person.id} references unknown childId ${childId}.`,
        );
      }
    }

    for (const storyId of person.storyIds) {
      if (!storyIds.has(storyId)) {
        errors.push(
          `Person ${person.id} references unknown storyId ${storyId}.`,
        );
      }
    }

    for (const eventId of person.eventIds) {
      if (!eventIds.has(eventId)) {
        errors.push(
          `Person ${person.id} references unknown eventId ${eventId}.`,
        );
      }
    }
  }

  for (const story of archive.stories) {
    for (const mediaId of story.mediaIds) {
      if (!mediaIds.has(mediaId)) {
        errors.push(`Story ${story.id} references unknown mediaId ${mediaId}.`);
      }
    }

    for (const sourceId of story.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(
          `Story ${story.id} references unknown sourceId ${sourceId}.`,
        );
      }
    }
  }

  for (const event of archive.events) {
    for (const sourceId of event.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(
          `Event ${event.id} references unknown sourceId ${sourceId}.`,
        );
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
