import "fake-indexeddb/auto";
import { beforeEach, after, test } from "node:test";
import assert from "node:assert/strict";
import {
  db,
  readArchive,
  saveArchive,
  mutateArchive,
  saveMemory,
  exportJson,
  importArchive,
  restoreBackup,
  listBackups,
  exportCsv,
} from "../src/lib/local-store";
import { validateArchive } from "../src/lib/archive-schema";
import { answerArchiveQuestion } from "../src/lib/advisor";
import { queryArchiveMemories } from "../src/lib/retrieval";
import type { Person } from "../src/lib/archive-types";
import { SAMPLE_FAMILY_ARCHIVE } from "../src/lib/fixtures/sample-archive";
import { ADVISOR_EVAL_CASES } from "../src/lib/fixtures/advisor-eval-fixtures";
const person = (id = "mother"): Person => ({
  id,
  givenName: "Meera",
  familyName: "Shah",
  isLiving: true,
  consentToShare: false,
  parentIds: [],
  spouseIds: [],
  childIds: [],
  storyIds: [],
  eventIds: [],
  relationshipToYou: "Mother",
});
beforeEach(async () => {
  await db.transaction("rw", db.tables, async () => {
    for (const table of db.tables) await table.clear();
  });
});
after(() => db.close());
test("first run is empty and archive identity survives reopening", async () => {
  const first = await readArchive();
  assert.equal(first.archive.people.length, 0);
  assert.equal(first.integrityCheckPassed, true);
  db.close();
  await db.open();
  const second = await readArchive();
  assert.equal(first.archive.archiveId, second.archive.archiveId);
  assert.equal(first.archive.createdAt, second.archive.createdAt);
});
test("people, stories, attached files and backlinks persist locally", async () => {
  await mutateArchive("person", "save", person());
  const form = new FormData();
  form.set("personId", "mother");
  form.set("title", "The village school");
  form.set(
    "narrative",
    "In 1974 I walked to school in Ahmedabad every morning.",
  );
  form.set("tags", "school, childhood");
  form.set(
    "file",
    new File(["A family recording"], "mother.webm", { type: "audio/webm" }),
  );
  const story = await saveMemory(form);
  db.close();
  await db.open();
  const { archive, integrityCheckPassed } = await readArchive();
  assert.equal(archive.stories[0].id, story.id);
  assert.deepEqual(archive.people[0].storyIds, [story.id]);
  assert.equal(archive.media[0].type, "audio");
  assert.equal(
    await (await db.files.toArray())[0].blob.text(),
    "A family recording",
  );
  assert.equal(integrityCheckPassed, true);
});
test("two stale tabs cannot silently overwrite one another", async () => {
  const { archive } = await readArchive();
  const first = structuredClone(archive);
  const stale = structuredClone(archive);
  first.owner.displayName = "First tab";
  await saveArchive(first);
  stale.owner.displayName = "Second tab";
  await assert.rejects(saveArchive(stale), /another tab/);
  assert.equal((await readArchive()).archive.owner.displayName, "First tab");
});
test("malformed imports and dangling references do not modify saved data", async () => {
  assert.equal(validateArchive({} as never).isValid, false);
  const { archive } = await readArchive();
  const invalid = { ...archive, stories: [{ id: "bad" }] };
  await assert.rejects(importArchive(invalid as never));
  assert.equal((await readArchive()).archive.stories.length, 0);
  assert.equal((await listBackups()).length, 0);
});
test("kinship edits are reciprocal and parent cycles are rejected", async () => {
  await mutateArchive("person", "save", person("mother"));
  await mutateArchive("person", "save", {
    ...person("child"),
    givenName: "Asha",
    parentIds: ["mother"],
  });
  let { archive } = await readArchive();
  assert.deepEqual(archive.people.find((p) => p.id === "mother")!.childIds, [
    "child",
  ]);
  await assert.rejects(
    mutateArchive("person", "save", {
      ...archive.people.find((p) => p.id === "mother")!,
      parentIds: ["child"],
    }),
    /loop/,
  );
  archive = (await readArchive()).archive;
  assert.deepEqual(
    archive.people.find((p) => p.id === "mother")!.parentIds,
    [],
  );
});
test("portable export imports media bytes to new local file IDs", async () => {
  await mutateArchive("person", "save", person());
  const form = new FormData();
  form.set("personId", "mother");
  form.set("title", "Her letter");
  form.set(
    "file",
    new File(["School was our second home."], "letter.txt", {
      type: "text/plain",
    }),
  );
  await saveMemory(form);
  const exported = JSON.parse(await exportJson());
  assert.match(exported.media[0].url, /^data:text\/plain;base64,/);
  const oldId = (await db.files.toArray())[0].id;
  await importArchive(exported);
  const { archive } = await readArchive();
  assert.notEqual(archive.media[0].url, `local-media:${oldId}`);
  const newFile = await db.files.get(archive.media[0].url.slice(12));
  assert.equal(await newFile!.blob.text(), "School was our second home.");
  assert.match(archive.stories[0].narrative, /second home/);
  assert.equal(archive.sources[0].url, archive.media[0].url);
});
test("restore keeps a backup of the replaced archive", async () => {
  await mutateArchive("person", "save", person());
  const snapshot = (await listBackups())[0];
  await restoreBackup(snapshot.fileName);
  assert.equal((await readArchive()).archive.people.length, 0);
  assert.equal((await listBackups()).length, 2);
  const prior = (await db.snapshots.toArray()).find(
    (s) => s.archive.people.length === 1,
  );
  assert.ok(prior);
  await restoreBackup(prior!.fileName);
  assert.equal((await readArchive()).archive.people.length, 1);
});
test("deleting a person with stories is rejected, deleting a story repairs backlinks", async () => {
  await mutateArchive("person", "save", person());
  const f = new FormData();
  f.set("personId", "mother");
  f.set("title", "School");
  f.set("narrative", "My school was in the village.");
  const story = await saveMemory(f);
  await assert.rejects(
    mutateArchive("person", "delete", undefined, "mother"),
    /memories/,
  );
  await mutateArchive("story", "delete", undefined, story.id);
  assert.deepEqual((await readArchive()).archive.people[0].storyIds, []);
});
test("search finds person names and refuses unrelated hashed-vector matches", () => {
  assert.ok(
    queryArchiveMemories(SAMPLE_FAMILY_ARCHIVE, "Rajesh").matches.length > 0,
  );
  assert.equal(
    queryArchiveMemories(SAMPLE_FAMILY_ARCHIVE, "xyzzzzquantum").matches.length,
    0,
  );
});
test("grounded advisor passes existing six regression cases without any network", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("Network calls are forbidden");
  };
  try {
    for (const c of ADVISOR_EVAL_CASES) {
      const response = await answerArchiveQuestion(
        SAMPLE_FAMILY_ARCHIVE,
        c.question,
        c.focusPersonId,
      );
      if (c.expectModeIn)
        assert.ok(c.expectModeIn.includes(response.mode), c.name);
      if (c.minCitations)
        assert.ok(response.citations.length >= c.minCitations, c.name);
      if (c.mustIncludeGuardrails)
        for (const guard of c.mustIncludeGuardrails)
          assert.ok(response.guardrails.includes(guard), c.name);
    }
  } finally {
    globalThis.fetch = original;
  }
});
test("CSV export neutralizes spreadsheet formulas", async () => {
  const { archive } = await readArchive();
  archive.people = [{ ...person(), givenName: '=HYPERLINK("bad")' }];
  assert.match(exportCsv(archive), /'=HYPERLINK/);
});
test("100 snapshots are retained and deleted media stays recoverable while referenced", async () => {
  await mutateArchive("person", "save", person());
  const form = new FormData();
  form.set("personId", "mother");
  form.set("title", "A recording");
  form.set(
    "file",
    new File(["recording"], "voice.webm", { type: "audio/webm" }),
  );
  const story = await saveMemory(form);
  const fileId = (await db.files.toArray())[0].id;
  await mutateArchive("story", "delete", undefined, story.id);
  assert.equal((await readArchive()).archive.media.length, 0);
  assert.ok(await db.files.get(fileId));
  for (let i = 0; i < 101; i++)
    await mutateArchive("settings", "save", { displayName: `Archive ${i}` });
  assert.equal((await listBackups()).length, 100);
  assert.equal(await db.files.get(fileId), undefined);
});
test("application source contains no network clients or hosted database integrations", async () => {
  const { readFile, readdir } = await import("node:fs/promises");
  async function walk(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const groups = await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? walk(`${dir}/${e.name}`)
          : Promise.resolve([`${dir}/${e.name}`]),
      ),
    );
    return groups.flat();
  }
  for (const file of await walk("src")) {
    const text = await readFile(file, "utf8");
    assert.doesNotMatch(
      file.endsWith("transcription.worker.ts")
        ? text.replace(/\bfetch\s*\(/g, "modelAssetGET(")
        : text,
      /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|cloudflare:workers|supabase|firebase|fonts\.googleapis/i,
      file,
    );
  }
});
test("interview drafts survive reopening and publish all answers atomically", async () => {
  const { createInterview, updateInterviewAnswer, finishInterview } =
    await import("../src/lib/interviews");
  await mutateArchive("person", "save", person());
  const draft = await createInterview("mother", "childhood");
  await updateInterviewAnswer(draft.id, "home", {
    text: "We lived near the river.",
  });
  await updateInterviewAnswer(draft.id, "school", {
    clip: {
      id: "clip-one",
      file: new Blob(["recording"], { type: "audio/webm" }),
      name: "answer.webm",
      seconds: 8,
    },
  });
  db.close();
  await db.open();
  assert.equal((await db.interviews.get(draft.id))?.answers.length, 2);
  const ids = await finishInterview(draft.id);
  const { archive } = await readArchive();
  assert.equal(ids.length, 2);
  assert.equal(archive.stories.length, 2);
  assert.equal(archive.media.length, 1);
  assert.equal(archive.stories[0].interview?.sessionId, draft.id);
  assert.equal(await db.interviews.get(draft.id), undefined);
  assert.equal(validateArchive(JSON.parse(await exportJson())).isValid, true);
});
test("empty interviews remain drafts instead of creating empty stories", async () => {
  const { createInterview, finishInterview } = await import(
    "../src/lib/interviews"
  );
  await mutateArchive("person", "save", person());
  const d = await createInterview("mother", "first-job");
  await assert.rejects(finishInterview(d.id), /at least one/);
  assert.ok(await db.interviews.get(d.id));
  assert.equal((await readArchive()).archive.stories.length, 0);
});
test("photo stories keep position tags, partial dates and narration through export/import", async () => {
  const { savePhotoStory, storiesForPerson } = await import(
    "../src/lib/photos"
  );
  await mutateArchive("person", "save", person());
  await mutateArchive("person", "save", {
    ...person("aunt"),
    givenName: "Nila",
  });
  const story = await savePhotoStory({
    personId: "mother",
    title: "At the old house",
    narrative: "Two sisters in the courtyard.",
    photo: new File(["fake image bytes"], "courtyard.png", {
      type: "image/png",
    }),
    narration: new File(["audio bytes"], "explanation.webm", {
      type: "audio/webm",
    }),
    details: {
      takenAt: "1974-06",
      approximate: true,
      place: "Ahmedabad",
      people: [{ personId: "aunt", x: 0.3, y: 0.5 }],
    },
  });
  let { archive } = await readArchive();
  assert.equal(story.mediaIds.length, 2);
  assert.equal(storiesForPerson(archive, "aunt")[0].id, story.id);
  assert.equal(
    queryArchiveMemories(archive, "Nila").matches[0]?.storyId,
    story.id,
  );
  await importArchive(JSON.parse(await exportJson()));
  archive = (await readArchive()).archive;
  const photo = archive.media.find((m) => m.type === "photo")!;
  assert.equal(photo.photo?.takenAt, "1974-06");
  assert.equal(photo.photo?.people[0].x, 0.3);
  assert.equal(photo.photo?.place, "Ahmedabad");
  assert.equal(archive.media.filter((m) => m.type === "audio").length, 1);
});
test("photo validation rejects impossible dates, missing people and out-of-bounds tags", async () => {
  const { savePhotoStory } = await import("../src/lib/photos");
  await mutateArchive("person", "save", person());
  const input = {
    personId: "mother",
    title: "Photo",
    narrative: "A caption",
    photo: new File(["image"], "photo.png", { type: "image/png" }),
    details: { takenAt: "1974-02-30", approximate: false, people: [] },
  };
  await assert.rejects(savePhotoStory(input), /date/i);
  await assert.rejects(
    savePhotoStory({
      ...input,
      details: {
        approximate: false,
        people: [{ personId: "missing", x: 0.2, y: 0.2 }],
      },
    }),
    /unknown person/,
  );
  await assert.rejects(
    savePhotoStory({
      ...input,
      details: {
        approximate: false,
        people: [{ personId: "mother", x: 2, y: 0.2 }],
      },
    }),
  );
  assert.equal((await readArchive()).archive.stories.length, 0);
  assert.equal(await db.files.count(), 0);
});
test("reviewed transcripts append to a story without losing the original narrative or media", async () => {
  const { appendTranscript } = await import("../src/lib/transcripts");
  await mutateArchive("person", "save", person());
  const form = new FormData();
  form.set("personId", "mother");
  form.set("title", "School years");
  form.set("narrative", "Original family notes.");
  form.set("file", new File(["audio"], "voice.webm", { type: "audio/webm" }));
  const story = await saveMemory(form);
  await appendTranscript(story.id, "We walked to school every morning.");
  const updated = (await readArchive()).archive.stories[0];
  assert.match(updated.narrative, /Original family notes/);
  assert.match(updated.narrative, /We walked to school/);
  assert.deepEqual(updated.mediaIds, story.mediaIds);
  assert.ok(updated.tags.includes("transcribed"));
});
