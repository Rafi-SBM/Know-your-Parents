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

export function validateArchive(archive: FamilyArchive): ValidationResult {
  const errors: string[] = [];

  if (!archive.archiveId.trim()) {
    errors.push("archiveId is required.");
  }

  if (archive.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    errors.push(
      `schemaVersion ${archive.schemaVersion} is not supported. Expected ${CURRENT_SCHEMA_VERSION}.`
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

    if (!person.familyName.trim()) {
      errors.push(`Person ${person.id} is missing familyName.`);
    }
  }

  for (const story of archive.stories) {
    if (!story.id.trim()) {
      errors.push("Each story must have an id.");
    }

    if (storyIds.has(story.id)) {
      errors.push(`Duplicate story id: ${story.id}`);
    }

    storyIds.add(story.id);

    if (!personIds.has(story.personId)) {
      errors.push(`Story ${story.id} references unknown personId ${story.personId}.`);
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
      errors.push(`Event ${event.id} references unknown personId ${event.personId}.`);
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
        errors.push(`Person ${person.id} references unknown parentId ${parentId}.`);
      }
    }

    for (const spouseId of person.spouseIds) {
      if (!personIds.has(spouseId)) {
        errors.push(`Person ${person.id} references unknown spouseId ${spouseId}.`);
      }
    }

    for (const childId of person.childIds) {
      if (!personIds.has(childId)) {
        errors.push(`Person ${person.id} references unknown childId ${childId}.`);
      }
    }

    for (const storyId of person.storyIds) {
      if (!storyIds.has(storyId)) {
        errors.push(`Person ${person.id} references unknown storyId ${storyId}.`);
      }
    }

    for (const eventId of person.eventIds) {
      if (!eventIds.has(eventId)) {
        errors.push(`Person ${person.id} references unknown eventId ${eventId}.`);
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
        errors.push(`Story ${story.id} references unknown sourceId ${sourceId}.`);
      }
    }
  }

  for (const event of archive.events) {
    for (const sourceId of event.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`Event ${event.id} references unknown sourceId ${sourceId}.`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
