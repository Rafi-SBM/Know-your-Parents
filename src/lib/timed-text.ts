import type { FamilyArchive, MediaTranscript } from "./archive-types";
import type { SpeechSegment } from "./speech-config";
export function reviewedTranscript(
  text: string,
  segments: SpeechSegment[],
  language: string,
): MediaTranscript {
  const clean = text.trim();
  if (!clean) throw new Error("The transcript is empty.");
  let previous = -1;
  return {
    text: clean,
    language,
    createdAt: new Date().toISOString(),
    segments: segments
      .filter((s) => s.text.trim())
      .map((s, i) => {
        const start = s.timestamp[0],
          end = s.timestamp[1];
        if (
          !Number.isFinite(start) ||
          start < 0 ||
          start < previous ||
          start > 86400 ||
          (end !== null &&
            (!Number.isFinite(end) || end <= start || end > 86400))
        )
          throw new Error(
            "The recording has invalid transcript timings. Please transcribe it again.",
          );
        previous = start;
        return {
          id: `segment-${i}-${crypto.randomUUID()}`,
          text: s.text.trim(),
          start,
          end,
        };
      }),
  };
}
const normalize = (text: string) =>
  text
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
const stop = new Set([
  "the",
  "and",
  "what",
  "when",
  "where",
  "was",
  "were",
  "about",
  "your",
  "their",
  "did",
  "for",
  "with",
  "you",
  "tell",
  "how",
]);
export function findTranscriptMatches(
  archive: FamilyArchive,
  storyId: string,
  query: string,
  limit = 6,
) {
  const story = archive.stories.find((s) => s.id === storyId);
  const terms = normalize(query)
    .split(" ")
    .filter((t) => t && !stop.has(t));
  if (!story || !terms.length) return [];
  return archive.media
    .filter(
      (m) =>
        story.mediaIds.includes(m.id) && ["audio", "video"].includes(m.type),
    )
    .flatMap((media) =>
      (media.transcript?.segments || []).flatMap((segment) => {
        const normalized = normalize(segment.text);
        const score = terms.filter((term) => normalized.includes(term)).length;
        return score ? [{ media, segment, score }] : [];
      }),
    )
    .sort((a, b) => b.score - a.score || a.segment.start - b.segment.start)
    .slice(0, limit);
}
