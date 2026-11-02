import type { FamilyArchive, MediaAsset } from "./archive-types";
import { readArchive, saveArchive, type LocalMedia } from "./local-store";
export interface PhotoPersonTag {
  personId: string;
  x: number;
  y: number;
}
export interface PhotoDetails {
  takenAt?: string;
  approximate: boolean;
  place?: string;
  people: PhotoPersonTag[];
}
export function photoDate(details?: PhotoDetails) {
  if (!details?.takenAt) return "";
  return `${details.approximate ? "Around " : ""}${details.takenAt}`;
}
export function storiesForPerson(archive: FamilyArchive, personId: string) {
  const taggedMedia = new Set(
    archive.media
      .filter((m) => m.photo?.people.some((t) => t.personId === personId))
      .map((m) => m.id),
  );
  return archive.stories.filter(
    (s) =>
      s.personId === personId || s.mediaIds.some((id) => taggedMedia.has(id)),
  );
}
export async function savePhotoStory(input: {
  personId: string;
  title: string;
  narrative: string;
  details: PhotoDetails;
  photo?: File;
  narration?: File;
  storyId?: string;
  mediaId?: string;
  expectedVersion?: string;
}) {
  const { archive } = await readArchive();
  const previous = input.storyId
    ? archive.stories.find((s) => s.id === input.storyId)
    : undefined;
  if (input.storyId && !previous)
    throw new Error("The photo story no longer exists.");
  if (!archive.people.some((p) => p.id === input.personId))
    throw new Error("Choose a family member.");
  if (!input.title.trim()) throw new Error("Add a title for this photo story.");
  const files: LocalMedia[] = [];
  const newMediaIds: string[] = [];
  const now = new Date().toISOString();
  let photo: MediaAsset | undefined;
  function addFile(file: File, type: "photo" | "audio") {
    if (file.size > 25 * 1024 * 1024 || !file.size)
      throw new Error("Choose a non-empty file smaller than 25 MB.");
    const fileId = crypto.randomUUID();
    const media: MediaAsset = {
      id: crypto.randomUUID(),
      title: file.name,
      type,
      url: `local-media:${fileId}`,
      capturedAt: now,
    };
    files.push({ id: fileId, blob: file, name: file.name });
    archive.media.push(media);
    newMediaIds.push(media.id);
    return media;
  }
  if (input.mediaId) {
    photo = archive.media.find(
      (m) => m.id === input.mediaId && m.type === "photo",
    );
    if (!photo || !previous?.mediaIds.includes(photo.id))
      throw new Error("Photo not found in this memory.");
  } else if (input.photo) {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(input.photo.type))
      throw new Error("Choose a JPEG, PNG, WebP, or GIF image.");
    photo = addFile(input.photo, "photo");
  }
  if (!photo) throw new Error("Choose a photo first.");
  photo.photo = input.details;
  if (input.narration) {
    if (!input.narration.type.startsWith("audio/"))
      throw new Error("The narration must be an audio recording.");
    addFile(input.narration, "audio");
  }
  const storyId = previous?.id || crypto.randomUUID();
  const sourceId = crypto.randomUUID();
  if (!previous)
    archive.sources.push({
      id: sourceId,
      title: input.title.trim(),
      recordedAt: now,
      recordedBy: input.personId,
    });
  const story = {
    ...previous,
    id: storyId,
    personId: input.personId,
    title: input.title.trim(),
    narrative: input.narrative.trim() || `Photo story: ${input.title.trim()}`,
    capturedAt: previous?.capturedAt || now,
    tags: [...new Set([...(previous?.tags || []), "photo-story"])],
    privacy: previous?.privacy || archive.settings.defaultStoryPrivacy,
    mediaIds: [...(previous?.mediaIds || []), ...newMediaIds],
    sourceIds: previous?.sourceIds || [sourceId],
  };
  archive.stories = [...archive.stories.filter((s) => s.id !== storyId), story];
  archive.people = archive.people.map((p) => ({
    ...p,
    storyIds: archive.stories
      .filter((s) => s.personId === p.id)
      .map((s) => s.id),
  }));
  archive.tags = [...new Set(archive.stories.flatMap((s) => s.tags))];
  await saveArchive(archive, input.expectedVersion, files);
  return story;
}
