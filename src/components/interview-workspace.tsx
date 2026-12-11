import { tr } from "@/lib/i18n";
import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, ArrowRight, Check, Mic, Trash2, Play } from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import { db } from "@/lib/local-store";
import {
  INTERVIEW_TOPICS,
  createInterview,
  updateInterviewAnswer,
  finishInterview,
  interviewTopic,
} from "@/lib/interviews";
import type { InterviewDraft } from "@/lib/interview-types";
import { BlobAudio, VoiceRecorder } from "./voice-recorder";
import { useRouter } from "@/lib/navigation";
import Link from "@/lib/navigation";
import { usePreference } from "@/lib/device-preferences";
export function InterviewWorkspace({ archive }: { archive: FamilyArchive }) {
  const [selected, setSelected] = useState("");
  const [personId, setPersonId] = useState(archive.people[0]?.id || "");
  const [topicId, setTopicId] = useState("childhood");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const drafts = useLiveQuery(
    () => db.interviews.orderBy("updatedAt").reverse().toArray(),
    [],
  );
  const draft = drafts?.find((d) => d.id === selected);
  async function begin() {
    setBusy(true);
    setError("");
    try {
      const d = await createInterview(personId, topicId);
      setSelected(d.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start interview.");
    } finally {
      setBusy(false);
    }
  }
  if (draft)
    return (
      <InterviewSession
        key={draft.id}
        draft={draft}
        archive={archive}
        back={() => setSelected("")}
      />
    );
  return (
    <div className="interview-setup">
      <section className="panel">
        <h2>{tr("Start a conversation")}</h2>
        <p className="muted">
          {tr(
            "Choose a person and a topic. You can write answers, record them, or do both.",
          )}
        </p>
        <label className="field">
          {tr("Who are you interviewing?")}
          <select
            value={personId}
            onChange={(e) => setPersonId(e.target.value)}
          >
            <option value="">{tr("Choose a person")}</option>
            {archive.people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.givenName} {p.familyName}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="topic-options">
          <legend>{tr("Interview topic")}</legend>
          {INTERVIEW_TOPICS.map((t) => (
            <label
              key={t.id}
              className={
                topicId === t.id ? "topic-option selected" : "topic-option"
              }
            >
              <input
                type="radio"
                name="interview-topic"
                checked={topicId === t.id}
                onChange={() => setTopicId(t.id)}
              />
              <span>
                <strong>{tr(t.title)}</strong>
                <small>{tr(t.description)}</small>
              </span>
              <span className="count">{t.questions.length}</span>
            </label>
          ))}
        </fieldset>
        {!archive.people.length && (
          <p className="muted">
            <Link className="text-button" href="/archive/people">
              {tr("Add a family member first")}
            </Link>
          </p>
        )}
        <button
          className="button primary"
          disabled={busy || !personId}
          onClick={begin}
        >
          {tr("Start interview")} <ArrowRight size={17} />
        </button>
        {error && (
          <p role="alert" className="status-message error">
            {tr(error)}
          </p>
        )}
      </section>
      <section className="panel">
        <h2>{tr("Continue an interview")}</h2>
        <p className="muted">
          {tr(
            "Draft answers and stopped recordings are saved on this device. Encrypted backups include saved drafts. Plain JSON exports include finished interviews.",
          )}
        </p>
        {drafts?.length ? (
          <div className="draft-list">
            {drafts.map((d) => (
              <div key={d.id}>
                <div>
                  <strong>{tr(interviewTopic(d.topicId)?.title)}</strong>
                  <p>
                    {archive.people.find((p) => p.id === d.personId)
                      ?.givenName || tr("Choose a person")}{" "}
                    ·{" "}
                    {
                      d.answers.filter((a) => a.text.trim() || a.clips.length)
                        .length
                    }{" "}
                    {tr("answers")}
                  </p>
                </div>
                <button
                  className="icon-button"
                  aria-label={`Resume ${tr(interviewTopic(d.topicId)?.title)} interview`}
                  onClick={() => setSelected(d.id)}
                >
                  <Play size={19} />
                </button>
                <button
                  className="icon-button danger"
                  aria-label={tr("Delete interview draft")}
                  onClick={async () => {
                    if (
                      confirm(
                        tr(
                          "Delete this interview draft and its recordings? This cannot be undone.",
                        ),
                      )
                    )
                      await db.interviews.delete(d.id);
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="tiny-muted">
            {tr("Your saved interview drafts will appear here.")}
          </p>
        )}
      </section>
    </div>
  );
}
function InterviewSession({
  draft,
  archive,
  back,
}: {
  draft: InterviewDraft;
  archive: FamilyArchive;
  back: () => void;
}) {
  const router = useRouter();
  const [parentMode] = usePreference("parent-mode", false);
  const topic = interviewTopic(draft.topicId)!;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState(
    draft.answers.find(
      (a) => a.questionId === topic.questions[draft.questionIndex][0],
    )?.text || "",
  );
  const [index, setIndex] = useState(draft.questionIndex);
  const [recordingKey, setRecordingKey] = useState(0);
  const [recordingActive, setRecordingActive] = useState(false);
  const [questionId, question] = topic.questions[index];
  const answer = draft.answers.find((a) => a.questionId === questionId);
  const answered = draft.answers.filter(
    (a) => a.text.trim() || a.clips.length,
  ).length;
  async function move(next: number) {
    setBusy(true);
    setError("");
    try {
      await updateInterviewAnswer(draft.id, questionId, { text });
      await db.interviews.update(draft.id, {
        questionIndex: next,
        updatedAt: new Date().toISOString(),
      });
      setIndex(next);
      setText(
        draft.answers.find((a) => a.questionId === topic.questions[next][0])
          ?.text || "",
      );
      setRecordingKey((k) => k + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this answer.");
    } finally {
      setBusy(false);
    }
  }
  async function finish() {
    setBusy(true);
    setError("");
    try {
      await updateInterviewAnswer(draft.id, questionId, { text });
      const ids = await finishInterview(draft.id, {
        topic: tr(topic.title),
        questions: Object.fromEntries(
          topic.questions.map(([id, question]) => [id, tr(question)]),
        ),
        recordedAnswer: tr("Recorded answer to"),
        sourceTitle: tr("{{topic}} interview", { topic: tr(topic.title) }),
      });
      router.refresh();
      router.push(`/archive/memories?storyId=${ids[0]}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not finish interview.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="interview-session">
      <button className="text-button" onClick={back} disabled={recordingActive}>
        <ArrowLeft size={17} />
        {tr("All interviews")}
      </button>
      <div className="session-header">
        <div>
          <p className="eyebrow">
            {tr(topic.title)} ·{" "}
            {archive.people.find((p) => p.id === draft.personId)?.givenName}
          </p>
          <h2>
            {tr("Question {{current}} of {{total}}", {
              current: index + 1,
              total: topic.questions.length,
            })}
          </h2>
        </div>
        <span className="tag">
          {tr("{{count}} answered", { count: answered })}
        </span>
      </div>
      <progress
        value={index + 1}
        max={topic.questions.length}
        aria-label={tr("Interview progress")}
      />
      {!archive.people.some((person) => person.id === draft.personId) && (
        <section className="panel editor-form">
          <h3>{tr("Choose a family member for this draft")}</h3>
          <p className="muted">
            {tr(
              "Its original profile is not in this archive. Your answers and recordings are still saved. Choose a person before finishing.",
            )}
          </p>
          <label className="field">
            {tr("Family member")}
            <select
              value=""
              disabled={recordingActive}
              onChange={(event) =>
                void db.interviews
                  .update(draft.id, {
                    personId: event.target.value,
                    updatedAt: new Date().toISOString(),
                  })
                  .catch((e) =>
                    setError(
                      e instanceof Error
                        ? e.message
                        : "Could not save this answer.",
                    ),
                  )
              }
            >
              <option value="">{tr("Choose a person")}</option>
              {archive.people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.givenName} {person.familyName}
                </option>
              ))}
            </select>
          </label>
          <Link className="text-button" href="/archive/people">
            {tr("Add a family member first")}
          </Link>
        </section>
      )}
      <section className="panel interview-question">
        <h3>{tr(question)}</h3>
        <VoiceRecorder
          onActiveChange={setRecordingActive}
          key={recordingKey}
          onClip={async (file, seconds) => {
            await updateInterviewAnswer(draft.id, questionId, {
              clip: { id: crypto.randomUUID(), file, name: file.name, seconds },
            });
          }}
        />
        {answer?.clips.map((c) => (
          <div className="answer-recording" key={c.id}>
            <BlobAudio blob={c.file} />
            <button
              className="icon-button danger"
              aria-label={tr("Remove answer recording")}
              onClick={() => {
                if (confirm(tr("Remove this recording from the draft?")))
                  void updateInterviewAnswer(draft.id, questionId, {
                    removeClipId: c.id,
                  });
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
        <details
          className="interview-notes"
          open={parentMode ? undefined : true}
        >
          <summary hidden={!parentMode}>{tr("Write or edit notes")}</summary>
          <label className="field">
            {tr("Answer or notes")}
            <textarea
              rows={6}
              value={text}
              maxLength={100000}
              onChange={(e) => {
                const next = e.target.value;
                setText(next);
                void updateInterviewAnswer(draft.id, questionId, {
                  text: next,
                }).catch((e) => setError(e.message));
              }}
              placeholder={tr(
                "Write their answer here. This draft saves as you type.",
              )}
            />
          </label>
        </details>
        <div className="session-navigation">
          <button
            className="button secondary"
            disabled={index === 0 || busy || recordingActive}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft size={16} />
            {tr("Previous")}
          </button>
          {index < topic.questions.length - 1 ? (
            <button
              className="button primary"
              onClick={() => move(index + 1)}
              disabled={busy || recordingActive}
            >
              {tr("Next question")} <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="button primary"
              onClick={finish}
              disabled={busy || recordingActive}
            >
              <Check size={17} />
              {busy ? tr("Saving…") : tr("Finish interview")}
            </button>
          )}
        </div>
      </section>
      <div className="session-finish">
        <p className="tiny-muted">
          {tr(
            "You can skip a question or finish early. Each answered question becomes a separate memory with its recordings attached.",
          )}
        </p>
        {index < topic.questions.length - 1 && (
          <button
            className="text-button"
            disabled={busy || recordingActive}
            onClick={finish}
          >
            {tr("Finish with saved answers")} <Check size={17} />
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="status-message error">
          {tr(error)}
        </p>
      )}
    </div>
  );
}
