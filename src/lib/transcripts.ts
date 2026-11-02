import { readArchive, saveArchive } from "./local-store";
import type { MediaTranscript } from "./archive-types";
export async function appendTranscript(
  storyId: string,
  text: string,
  timing?: { mediaId: string; transcript: MediaTranscript },
) {
  const clean = text.trim();
  if (!clean) throw new Error("The transcript is empty.");
  const { archive } = await readArchive();
  const story = archive.stories.find((s) => s.id === storyId);
  if (!story) throw new Error("This memory no longer exists.");
  if (timing) {
    const media = archive.media.find(
      (m) =>
        m.id === timing.mediaId &&
        story.mediaIds.includes(m.id) &&
        ["audio", "video"].includes(m.type),
    );
    if (!media)
      throw new Error(
        "This recording no longer belongs to the selected memory.",
      );
    media.transcript = timing.transcript;
  }
  story.narrative = `${story.narrative}\n\nTranscript\n${clean}`;
  if (story.narrative.length > 100000)
    throw new Error(
      "This transcript would exceed the story text limit. Save it as a separate memory.",
    );
  if (!story.tags.includes("transcribed")) story.tags.push("transcribed");
  archive.tags = [...new Set(archive.stories.flatMap((s) => s.tags))];
  await saveArchive(archive);
  return story;
}
