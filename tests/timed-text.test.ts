import "fake-indexeddb/auto";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  db,
  mutateArchive,
  saveMemory,
  exportJson,
  importArchive,
  readArchive,
} from "../src/lib/local-store";
import {
  reviewedTranscript,
  findTranscriptMatches,
} from "../src/lib/timed-text";
import { appendTranscript } from "../src/lib/transcripts";
import { queryArchiveMemories } from "../src/lib/retrieval";
import { validateArchive } from "../src/lib/archive-schema";
after(() => db.close());
test("reviewed sentences preserve their source timings and reject invalid ranges", () => {
  const value = reviewedTranscript(
    "A corrected name.",
    [{ text: "A corrected name.", timestamp: [12, 17] }],
    "english",
  );
  assert.equal(value.segments[0].start, 12);
  assert.equal(value.segments[0].end, 17);
  assert.equal(value.segments[0].text, "A corrected name.");
  assert.throws(() =>
    reviewedTranscript("Text", [{ text: "Text", timestamp: [10, 3] }], "auto"),
  );
  assert.throws(() =>
    reviewedTranscript(
      "Text",
      [{ text: "Text", timestamp: [NaN, null] }],
      "auto",
    ),
  );
});
test("searchable timed transcripts roundtrip backups and remain bound to the correct recording", async () => {
  await mutateArchive("person", "save", {
    id: "parent",
    givenName: "Fictional",
    familyName: "Parent",
    isLiving: true,
    consentToShare: false,
    parentIds: [],
    spouseIds: [],
    childIds: [],
    storyIds: [],
    eventIds: [],
  });
  const form = new FormData();
  form.set("personId", "parent");
  form.set("title", "A recording");
  form.set("narrative", "Original notes");
  form.set(
    "file",
    new File(["fictional audio"], "voice.webm", { type: "audio/webm" }),
  );
  const story = await saveMemory(form);
  const mediaId = story.mediaIds[0];
  const transcript = reviewedTranscript(
    "We lived in హైదరాబాద్ near the school.",
    [
      {
        text: "We lived in హైదరాబాద్ near the school.",
        timestamp: [8.5, 13.2],
      },
    ],
    "telugu",
  );
  await appendTranscript(story.id, transcript.text, { mediaId, transcript });
  const before = (await readArchive()).archive;
  assert.equal(
    findTranscriptMatches(before, story.id, "హైదరాబాద్")[0].segment.start,
    8.5,
  );
  assert.equal(
    queryArchiveMemories(before, "హైదరాబాద్").matches[0].storyId,
    story.id,
  );
  assert.equal(
    findTranscriptMatches(before, story.id, "unrelated volcano").length,
    0,
  );
  await assert.rejects(
    appendTranscript(story.id, "Bad recording", {
      mediaId: "missing",
      transcript,
    }),
    /no longer belongs/,
  );
  await importArchive(JSON.parse(await exportJson()));
  const restored = (await readArchive()).archive;
  assert.equal(
    findTranscriptMatches(restored, story.id, "school")[0].segment.end,
    13.2,
  );
  assert.ok(restored.stories[0].narrative.includes("Original notes"));
  restored.media[0].transcript!.segments[0].end = 1;
  assert.equal(validateArchive(restored).isValid, false);
});
