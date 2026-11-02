import { z } from "zod";
import type { FamilyArchive } from "./archive-types";
import { validateArchive } from "./archive-schema";
import { blobToDataUrl, db, exportJson, importArchive } from "./local-store";
import { interviewTopic } from "./interviews";
import type { InterviewDraft } from "./interview-types";
const draftSchema = z.object({
  id: z.string().min(1).max(200),
  personId: z.string().min(1).max(200),
  topicId: z.string(),
  questionIndex: z.number().int().min(0).max(4),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        text: z.string().max(100000),
        clips: z
          .array(
            z.object({
              id: z.string(),
              name: z.string().max(500),
              seconds: z.number().min(0).max(86400),
              data: z.string().max(36000000),
            }),
          )
          .max(100),
      }),
    )
    .max(5),
});
export interface PortableBackup {
  archive: FamilyArchive;
  drafts: InterviewDraft[];
}
export async function createPortableBackup() {
  const archive = JSON.parse(await exportJson()) as FamilyArchive;
  const drafts = await db.interviews.toArray();
  return JSON.stringify({
    format: "know-your-parents-complete",
    version: 1,
    archive,
    drafts: await Promise.all(
      drafts.map(async (d) => ({
        ...d,
        answers: await Promise.all(
          d.answers.map(async (a) => ({
            ...a,
            clips: await Promise.all(
              a.clips.map(async ({ file, ...clip }) => ({
                ...clip,
                data: await blobToDataUrl(file),
              })),
            ),
          })),
        ),
      })),
    ),
  });
}
export function parsePortableBackup(content: string): PortableBackup {
  const value = JSON.parse(content);
  if (
    value?.format !== "know-your-parents-complete" ||
    value.version !== 1 ||
    !Array.isArray(value.drafts) ||
    value.drafts.length > 1000
  )
    throw new Error("This backup format is not supported.");
  const check = validateArchive(value.archive);
  if (!check.isValid) throw new Error(check.errors.slice(0, 3).join(" "));
  const drafts: InterviewDraft[] = value.drafts.map((raw: unknown) => {
    const d = draftSchema.parse(raw),
      topic = interviewTopic(d.topicId);
    if (
      !topic ||
      !value.archive.people.some((p: { id: string }) => p.id === d.personId) ||
      new Set(d.answers.map((a) => a.questionId)).size !== d.answers.length
    )
      throw new Error("This backup contains an invalid interview draft.");
    return {
      ...d,
      answers: d.answers.map((a) => {
        if (!topic.questions.some(([id]) => id === a.questionId))
          throw new Error("Unknown interview question in backup.");
        return {
          ...a,
          clips: a.clips.map(({ data, ...clip }) => {
            const match =
              /^data:(audio\/[a-z0-9.+-]+);base64,([a-zA-Z0-9+/=]+)$/.exec(
                data,
              );
            if (!match)
              throw new Error("Invalid recording in interview backup.");
            const bytes = Uint8Array.from(atob(match[2]), (c) =>
              c.charCodeAt(0),
            );
            if (bytes.length > 25 * 1024 * 1024)
              throw new Error("A draft recording exceeds 25 MB.");
            return { ...clip, file: new Blob([bytes], { type: match[1] }) };
          }),
        };
      }),
    };
  });
  return { archive: value.archive, drafts };
}
export async function restorePortableBackup(backup: PortableBackup) {
  return importArchive(backup.archive, backup.drafts);
}
