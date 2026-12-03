import { db, readArchive, saveArchive, type LocalMedia } from "./local-store";
import type {
  InterviewDraft,
  InterviewAnswer,
  InterviewClip,
} from "./interview-types";

export const INTERVIEW_TOPICS = [
  {
    id: "childhood",
    title: "Childhood",
    description: "Home, school, friends, and growing up.",
    questions: [
      ["home", "What was your childhood home like?"],
      ["school", "What did you enjoy doing after school?"],
      ["friend", "Who was your closest friend, and what did you do together?"],
      ["parents", "What is something your parents used to say?"],
      ["remember", "What childhood moment do you still remember clearly?"],
    ],
  },
  {
    id: "first-job",
    title: "First job",
    description: "Finding work and learning along the way.",
    questions: [
      ["first", "How did you find your first job?"],
      ["day", "What do you remember about your first day?"],
      ["work", "What was a normal working day like?"],
      ["people", "Who helped you when you were starting out?"],
      ["lesson", "What did that job teach you?"],
    ],
  },
  {
    id: "traditions",
    title: "Family traditions",
    description: "Food, celebrations, and things passed down.",
    questions: [
      ["celebrate", "Which celebration brought your family together?"],
      ["food", "What food did your family always make?"],
      ["learn", "Who taught you a family tradition?"],
      ["change", "How have your family traditions changed?"],
      ["keep", "Which tradition would you like the next generation to keep?"],
    ],
  },
] as const;
export function interviewTopic(id: string) {
  return INTERVIEW_TOPICS.find((t) => t.id === id);
}
export async function createInterview(personId: string, topicId: string) {
  const { archive } = await readArchive();
  if (
    !archive.people.some((p) => p.id === personId) ||
    !interviewTopic(topicId)
  )
    throw new Error("Choose a person and an interview topic.");
  const now = new Date().toISOString();
  const draft: InterviewDraft = {
    id: crypto.randomUUID(),
    personId,
    topicId,
    questionIndex: 0,
    answers: [],
    createdAt: now,
    updatedAt: now,
  };
  await db.interviews.add(draft);
  return draft;
}
export async function updateInterviewAnswer(
  id: string,
  questionId: string,
  patch: { text?: string; clip?: InterviewClip; removeClipId?: string },
) {
  await db.transaction("rw", db.interviews, async () => {
    const draft = await db.interviews.get(id);
    if (!draft) throw new Error("Interview draft not found.");
    if (
      !interviewTopic(draft.topicId)?.questions.some(
        ([key]) => key === questionId,
      )
    )
      throw new Error("Unknown interview question.");
    const previous = draft.answers.find((a) => a.questionId === questionId) || {
      questionId,
      text: "",
      clips: [],
    };
    const answer: InterviewAnswer = {
      ...previous,
      text: patch.text ?? previous.text,
      clips: [
        ...previous.clips.filter((c) => c.id !== patch.removeClipId),
        ...(patch.clip ? [patch.clip] : []),
      ],
    };
    await db.interviews.update(id, {
      answers: [
        ...draft.answers.filter((a) => a.questionId !== questionId),
        answer,
      ],
      updatedAt: new Date().toISOString(),
    });
  });
}
export async function finishInterview(
  id: string,
  wording?: {
    topic: string;
    questions: Record<string, string>;
    recordedAnswer: string;
    sourceTitle: string;
  },
) {
  const draft = await db.interviews.get(id);
  if (!draft) throw new Error("Interview draft not found.");
  const topic = interviewTopic(draft.topicId);
  const { archive } = await readArchive();
  const person = archive.people.find((p) => p.id === draft.personId);
  if (!person || !topic)
    throw new Error("Choose an existing family member for this interview.");
  const already = archive.stories.filter((s) => s.interview?.sessionId === id);
  if (already.length) {
    await db.interviews.delete(id);
    return already.map((s) => s.id);
  }
  const answers = topic.questions.flatMap(([questionId, question]) => {
    const answer = draft.answers.find((a) => a.questionId === questionId);
    return answer && (answer.text.trim() || answer.clips.length)
      ? [{ answer, question }]
      : [];
  });
  if (!answers.length)
    throw new Error("Write or record at least one answer before finishing.");
  const files: LocalMedia[] = [];
  const storyIds: string[] = [];
  const now = new Date().toISOString();
  for (const { answer, question } of answers) {
    const displayedQuestion = wording?.questions[answer.questionId] || question;
    const mediaIds: string[] = [];
    for (const clip of answer.clips) {
      if (clip.file.size > 25 * 1024 * 1024)
        throw new Error("A recording exceeds the 25 MB limit.");
      const fileId = crypto.randomUUID(),
        mediaId = crypto.randomUUID();
      files.push({ id: fileId, blob: clip.file, name: clip.name });
      archive.media.push({
        id: mediaId,
        title: clip.name,
        type: "audio",
        url: `local-media:${fileId}`,
        capturedAt: now,
      });
      mediaIds.push(mediaId);
    }
    const storyId = crypto.randomUUID(),
      sourceId = crypto.randomUUID();
    storyIds.push(storyId);
    archive.sources.push({
      id: sourceId,
      title: wording?.sourceTitle || `${topic.title} interview`,
      recordedAt: now,
      recordedBy: person.givenName,
    });
    archive.stories.push({
      id: storyId,
      personId: person.id,
      title: displayedQuestion,
      narrative:
        answer.text.trim() ||
        `${wording?.recordedAnswer || "Recorded answer to"}: ${displayedQuestion}`,
      narratorName: [person.givenName, person.familyName].join(" ").trim(),
      capturedAt: now,
      tags: ["interview", topic.id],
      privacy: archive.settings.defaultStoryPrivacy,
      mediaIds,
      sourceIds: [sourceId],
      interview: {
        sessionId: id,
        topic: wording?.topic || topic.title,
        questionId: answer.questionId,
      },
    });
  }
  person.storyIds.push(...storyIds);
  archive.tags = [...new Set(archive.stories.flatMap((s) => s.tags))];
  await saveArchive(archive, undefined, files);
  await db.interviews.delete(id);
  return storyIds;
}
