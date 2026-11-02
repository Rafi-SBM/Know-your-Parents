import { test } from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_FAMILY_ARCHIVE } from "../src/lib/fixtures/sample-archive";
import {
  selectBookChapters,
  buildBookHtml,
  type BookOptions,
} from "../src/lib/family-book";
const options = (extra: Partial<BookOptions> = {}): BookOptions => ({
  title: "Family <stories>",
  subtitle: "Private & local",
  personIds: [SAMPLE_FAMILY_ARCHIVE.people[0].id],
  storyIds: [SAMPLE_FAMILY_ARCHIVE.stories[0].id],
  includePhotos: false,
  includeTimeline: false,
  ...extra,
});
test("book selection excludes unselected people, memories, and timelines", () => {
  const chapters = selectBookChapters(SAMPLE_FAMILY_ARCHIVE, options());
  assert.equal(chapters.length, 1);
  assert.equal(chapters[0].stories.length, 1);
  assert.equal(chapters[0].events.length, 0);
  const html = buildBookHtml(SAMPLE_FAMILY_ARCHIVE, options());
  assert.ok(html.includes(SAMPLE_FAMILY_ARCHIVE.stories[0].title));
  assert.ok(!html.includes(SAMPLE_FAMILY_ARCHIVE.stories[1].title));
  assert.match(html, /Family &lt;stories&gt;/);
  assert.match(html, /Private &amp; local/);
  assert.doesNotMatch(html, /<script|<iframe|https?:\/\//i);
});
test("book export escapes stored markup and rejects remote or executable photo URLs", () => {
  const archive = structuredClone(SAMPLE_FAMILY_ARCHIVE);
  archive.stories[0].narrative = '<script>alert("x")</script>';
  archive.media.push({
    id: "book-photo",
    title: "<img onerror=bad>",
    type: "photo",
    url: "local-media:00000000-0000-0000-0000-000000000000",
  });
  archive.stories[0].mediaIds.push("book-photo");
  const html = buildBookHtml(archive, options({ includePhotos: true }), {
    "book-photo": "javascript:alert(1)",
  });
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script|javascript:|onerror=bad>/);
  const withImage = buildBookHtml(archive, options({ includePhotos: true }), {
    "book-photo": "data:image/png;base64,aW1hZ2U=",
  });
  assert.match(withImage, /data:image\/png;base64,aW1hZ2U=/);
});
test("a book can include biographies and milestones without including any stories", () => {
  const chapters = selectBookChapters(
    SAMPLE_FAMILY_ARCHIVE,
    options({ storyIds: [], includeTimeline: true }),
  );
  assert.equal(chapters[0].stories.length, 0);
  assert.ok(chapters[0].events.length > 0);
  assert.throws(
    () => buildBookHtml(SAMPLE_FAMILY_ARCHIVE, options({ personIds: [] })),
    /at least one person/,
  );
});
