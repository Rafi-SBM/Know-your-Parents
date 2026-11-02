import "fake-indexeddb/auto";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  db,
  mutateArchive,
  saveMemory,
  readArchive,
  exportJson,
  importArchive,
} from "../src/lib/local-store";
import {
  saveFavourite,
  removeFavourite,
  parseClipTime,
} from "../src/lib/favourites";
import { clipSamples, wavFile } from "../src/lib/audio-clip";
import {
  buildBookHtml,
  selectBookChapters,
  type BookOptions,
} from "../src/lib/family-book";
after(() => db.close());
test("clip ranges and WAV output contain only selected samples", async () => {
  assert.equal(parseClipTime("1:25.5"), 85.5);
  assert.throws(() => parseClipTime("1:99"));
  assert.throws(() => parseClipTime("-2"));
  const samples = new Float32Array(32000);
  samples.fill(1, 8000, 16000);
  const selected = clipSamples([samples], 8000, 1, 2);
  assert.equal(selected.length, 8000);
  assert.ok(selected.every((sample) => sample === 1));
  const bytes = await wavFile(selected, 8000).arrayBuffer();
  assert.equal(new TextDecoder().decode(bytes.slice(0, 4)), "RIFF");
  assert.equal(new DataView(bytes).getUint32(40, true), 16000);
  assert.throws(() => clipSamples([samples], 8000, 2, 10));
  assert.throws(() =>
    clipSamples([new Float32Array(200 * 8000)], 8000, 0, 181),
  );
});
test("favourites survive import and can be selected separately from full stories in books", async () => {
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
  form.set("title", "Fictional recording");
  form.set("narrative", "Unselected full narrative");
  form.set(
    "file",
    new File(["fake recording"], "voice.wav", { type: "audio/wav" }),
  );
  const story = await saveMemory(form);
  const favourite = await saveFavourite(story.id, {
    quote: '<script>alert("quote")</script>',
    mediaId: story.mediaIds[0],
    start: 2,
    end: 8,
  });
  await assert.rejects(
    saveFavourite(story.id, {
      quote: favourite.quote,
      mediaId: story.mediaIds[0],
      start: 2,
      end: 8,
    }),
    /already/,
  );
  await assert.rejects(
    saveFavourite(story.id, {
      quote: "Too long",
      mediaId: story.mediaIds[0],
      start: 0,
      end: 181,
    }),
    /three minutes/,
  );
  await assert.rejects(
    saveFavourite(story.id, {
      quote: "Wrong recording",
      mediaId: "missing",
      start: 2,
      end: 8,
    }),
  );
  await importArchive(JSON.parse(await exportJson()));
  const archive = (await readArchive()).archive;
  assert.equal(archive.stories[0].favourites![0].start, 2);
  const options: BookOptions = {
    title: "Highlights",
    subtitle: "",
    personIds: ["parent"],
    storyIds: [],
    includePhotos: false,
    includeTimeline: false,
    favouriteIds: [favourite.id],
  };
  assert.equal(selectBookChapters(archive, options)[0].highlights.length, 1);
  const html = buildBookHtml(archive, options, {
    [`clip:${favourite.id}`]: "data:audio/wav;base64,UklGRg==",
  });
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("data:audio/wav;base64,UklGRg=="));
  assert.ok(!html.includes("Unselected full narrative"));
  assert.ok(
    !buildBookHtml(archive, { ...options, favouriteIds: [] }).includes("alert"),
  );
  assert.ok(
    !buildBookHtml(archive, options, {
      [`clip:${favourite.id}`]: "https://example.com/voice.wav",
    }).includes("example.com"),
  );
  await removeFavourite(story.id, favourite.id);
  assert.equal((await readArchive()).archive.stories[0].favourites!.length, 0);
  assert.equal((await readArchive()).archive.media.length, 1);
});
