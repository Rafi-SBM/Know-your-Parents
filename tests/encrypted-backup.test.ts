import "fake-indexeddb/auto";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import {
  encryptBackup,
  decryptBackup,
  backupReminderDue,
  backupVersion,
} from "../src/lib/encrypted-backup";
import {
  db,
  mutateArchive,
  readArchive,
  exportJson,
  importArchive,
} from "../src/lib/local-store";
import { createInterview, updateInterviewAnswer } from "../src/lib/interviews";
import {
  createPortableBackup,
  parsePortableBackup,
  restorePortableBackup,
} from "../src/lib/portable-backup";
after(() => db.close());
test("encrypted backups roundtrip Unicode without disclosing plaintext and use fresh nonces", async () => {
  const content = JSON.stringify({
    title: "అమ్మ జ్ఞాపకాలు",
    story: "Family secret phrase",
  });
  const password = "a long family passphrase";
  const first = await encryptBackup(content, password),
    second = await encryptBackup(content, password);
  assert.notEqual(first, second);
  assert.ok(!first.includes("Family secret phrase"));
  assert.equal(await decryptBackup(first, password), content);
  await assert.rejects(
    decryptBackup(first, "wrong password"),
    /incorrect|damaged/,
  );
  const tampered = JSON.parse(first);
  tampered.ciphertext =
    (tampered.ciphertext[0] === "A" ? "B" : "A") + tampered.ciphertext.slice(1);
  await assert.rejects(
    decryptBackup(JSON.stringify(tampered), password),
    /incorrect|damaged/,
  );
  tampered.iterations = 1;
  await assert.rejects(
    decryptBackup(JSON.stringify(tampered), password),
    /not supported/,
  );
  await assert.rejects(encryptBackup(content, "short"), /at least 12/);
});
test("backup reminders wait a week, respect snoozing, and ignore an unchanged archive", () => {
  const now = Date.parse("2026-11-02T00:00:00Z");
  const last = { downloadedAt: "2026-10-20T00:00:00Z", archiveVersion: "old" };
  assert.equal(backupReminderDue(null, "new", 0, now), true);
  assert.equal(backupReminderDue(last, "new", now + 1, now), false);
  assert.equal(backupReminderDue(last, "old", 0, now), false);
  assert.equal(backupReminderDue(last, "new", 0, now), true);
  assert.equal(
    backupReminderDue(
      { ...last, downloadedAt: "2026-11-01T00:00:00Z" },
      "new",
      0,
      now,
    ),
    false,
  );
});
test("backup reminders notice draft changes and ignore draft ordering", () => {
  const draft = { id: "draft", updatedAt: "2026-11-01T00:00:00Z" };
  assert.notEqual(
    backupVersion("same-archive", [draft]),
    backupVersion("same-archive", [
      { ...draft, updatedAt: "2026-11-02T00:00:00Z" },
    ]),
  );
  const other = { ...draft, id: "other" };
  assert.equal(
    backupVersion("same-archive", [draft, other]),
    backupVersion("same-archive", [other, draft]),
  );
});
test("complete portable backups restore draft recordings without overwriting later answers", async () => {
  await mutateArchive("person", "save", {
    id: "test-parent",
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
  const draft = await createInterview("test-parent", "childhood");
  await updateInterviewAnswer(draft.id, "home", {
    text: "A fictional home",
    clip: {
      id: "clip",
      name: "voice.webm",
      seconds: 5,
      file: new Blob(["fictional audio"], { type: "audio/webm;codecs=opus" }),
    },
  });
  const portable = parsePortableBackup(await createPortableBackup());
  const orphaned = JSON.parse(await createPortableBackup());
  orphaned.archive.people = [];
  assert.equal(parsePortableBackup(JSON.stringify(orphaned)).drafts.length, 1);
  assert.equal(
    await portable.drafts[0].answers[0].clips[0].file.text(),
    "fictional audio",
  );
  assert.equal(portable.drafts[0].answers[0].clips[0].file.type, "audio/webm");
  await updateInterviewAnswer(draft.id, "home", { text: "A later answer" });
  await restorePortableBackup(portable);
  const restored = await db.interviews.toArray();
  assert.equal(restored.length, 2);
  assert.ok(restored.some((d) => d.answers[0].text === "A later answer"));
  assert.ok(restored.some((d) => d.answers[0].text === "A fictional home"));
  assert.ok((await readArchive()).integrityCheckPassed);
  const before = await exportJson();
  assert.throws(() => parsePortableBackup('{"version":1}'));
  assert.equal(await exportJson(), before);
  await importArchive(JSON.parse(before));
});
