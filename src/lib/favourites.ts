import type { FavouriteMoment } from "./archive-types";
import { readArchive, saveArchive } from "./local-store";
export function parseClipTime(value: string) {
  const parts = value.trim().split(":");
  if (
    !parts.length ||
    parts.length > 3 ||
    parts.some((p) => !/^\d+(?:\.\d+)?$/.test(p))
  )
    throw new Error("Use seconds or a time such as 1:25.");
  if (parts.length > 1 && parts.slice(1).some((p) => Number(p) >= 60))
    throw new Error("Minutes and seconds must be below 60.");
  const time = parts.reduce((total, p) => total * 60 + Number(p), 0);
  if (!Number.isFinite(time) || time > 86400)
    throw new Error("Enter a valid clip time.");
  return time;
}
export async function saveFavourite(
  storyId: string,
  input: Omit<FavouriteMoment, "id" | "createdAt">,
) {
  const { archive } = await readArchive();
  const story = archive.stories.find((s) => s.id === storyId);
  if (!story) throw new Error("This memory no longer exists.");
  const favourite: FavouriteMoment = {
    ...input,
    quote: input.quote.trim(),
    note: input.note?.trim(),
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  if (
    story.favourites?.some(
      (f) =>
        f.quote === favourite.quote &&
        f.mediaId === favourite.mediaId &&
        f.start === favourite.start &&
        f.end === favourite.end,
    )
  )
    throw new Error("This moment is already in your favourites.");
  story.favourites = [...(story.favourites || []), favourite];
  await saveArchive(archive);
  return favourite;
}
export async function removeFavourite(storyId: string, id: string) {
  const { archive } = await readArchive();
  const story = archive.stories.find((s) => s.id === storyId);
  if (!story) throw new Error("This memory no longer exists.");
  story.favourites = (story.favourites || []).filter((f) => f.id !== id);
  await saveArchive(archive);
}
