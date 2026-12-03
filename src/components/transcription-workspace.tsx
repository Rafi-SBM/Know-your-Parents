import { tr } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import {
  Download,
  Mic,
  Play,
  Square,
  Trash2,
  Check,
  Loader2,
} from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import { db, saveMemory } from "@/lib/local-store";
import { appendTranscript } from "@/lib/transcripts";
import { reviewedTranscript } from "@/lib/timed-text";
import { INTERFACE_LANGUAGES } from "@/lib/languages";
import { decodeForSpeech, speechTime } from "@/lib/audio";
import {
  SPEECH_CACHE,
  SPEECH_RUNTIME_CACHE,
  SPEECH_MARKER,
  SPEECH_LANGUAGES,
  type SpeechResponse,
  type SpeechSegment,
} from "@/lib/speech-config";
import { BlobAudio } from "./voice-recorder";
import { useRouter } from "@/lib/navigation";
export function TranscriptionWorkspace({
  archive,
}: {
  archive: FamilyArchive;
}) {
  const router = useRouter();
  const worker = useRef<Worker | null>(null);
  const job = useRef(0);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<
    "idle" | "download" | "decode" | "transcribe"
  >("idle");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number>();
  const [selected, setSelected] = useState("");
  const [file, setFile] = useState<File>();
  const [blob, setBlob] = useState<Blob>();
  const [language, setLanguage] = useState("auto");
  const [text, setText] = useState("");
  const [segments, setSegments] = useState<SpeechSegment[]>([]);
  const [personId, setPersonId] = useState(archive.people[0]?.id || "");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState("");
  const audios = archive.media.filter(
    (m) => m.type === "audio" || m.type === "video",
  );
  const busy = state !== "idle";
  async function cacheReady() {
    if (!("caches" in window)) return false;
    const c = await caches.open(SPEECH_CACHE);
    return Boolean(await c.match(SPEECH_MARKER));
  }
  useEffect(() => {
    void cacheReady()
      .then(setReady)
      .catch(() => setReady(false));
    return () => {
      job.current++;
      worker.current?.terminate();
    };
  }, []);
  useEffect(() => {
    let active = true;
    setText("");
    setSegments([]);
    setError("");
    if (file) {
      setTarget("");
      setBlob(file);
      setTitle(file.name.replace(/\.[^.]+$/, ""));
      return;
    }
    const media = archive.media.find((m) => m.id === selected);
    const story = media
      ? archive.stories.find((s) => s.mediaIds.includes(media.id))
      : undefined;
    setTarget(story?.id || "");
    setTitle(story ? `${story.title} — transcript` : "");
    if (!media) {
      setBlob(undefined);
      return;
    }
    void db.files.get(media.url.slice(12)).then((f) => {
      if (active) setBlob(f?.blob);
    });
    return () => {
      active = false;
    };
  }, [selected, file]);
  function getWorker() {
    if (worker.current) return worker.current;
    const w = new Worker(
      new URL("../workers/transcription.worker.ts", import.meta.url),
      { type: "module" },
    );
    w.onmessage = (e: MessageEvent<SpeechResponse>) => {
      const data = e.data;
      if (data.type === "progress") {
        setStatus(data.message);
        setProgress(data.progress);
      } else if (data.type === "ready") {
        setReady(true);
        setState("idle");
        setStatus("Speech model saved. You can now transcribe offline.");
        setProgress(undefined);
      } else if (data.type === "result") {
        setText(data.text);
        setSegments(data.segments);
        setState("idle");
        setStatus(
          data.text
            ? "Transcript ready. Review and edit it before saving."
            : "No speech was found. Try another recording.",
        );
        setProgress(undefined);
      } else {
        setError(data.message);
        setState("idle");
        setProgress(undefined);
        w.terminate();
        worker.current = null;
      }
    };
    w.onerror = () => {
      setError(
        "The local speech worker could not start. Try updating your browser or using a shorter recording.",
      );
      setState("idle");
      worker.current?.terminate();
      worker.current = null;
    };
    worker.current = w;
    return w;
  }
  function download() {
    setError("");
    setState("download");
    setStatus("Preparing the speech model download…");
    try {
      getWorker().postMessage({ type: "download" });
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not start model download.",
      );
      setState("idle");
    }
  }
  async function transcribe() {
    if (!blob || !ready) return;
    const current = ++job.current;
    setError("");
    setText("");
    setSegments([]);
    setState("decode");
    setStatus("Decoding the recording on this device…");
    try {
      const samples = await decodeForSpeech(blob);
      if (current !== job.current) return;
      setState("transcribe");
      getWorker().postMessage(
        { type: "transcribe", audio: samples, language },
        [samples.buffer],
      );
    } catch (e) {
      if (current === job.current) {
        setError(
          e instanceof Error
            ? e.message
            : "This audio format could not be decoded.",
        );
        setState("idle");
      }
    }
  }
  async function cancel() {
    job.current++;
    worker.current?.terminate();
    worker.current = null;
    setState("idle");
    setProgress(undefined);
    setStatus("Stopped. Your original recording has not changed.");
    setReady(await cacheReady());
  }
  async function save() {
    setSaving(true);
    setError("");
    try {
      if (target) {
        const s = await appendTranscript(target, text, {
          mediaId: selected,
          transcript: reviewedTranscript(text, segments, language),
        });
        router.refresh();
        router.push(`/archive/memories?storyId=${s.id}`);
      } else {
        if (!file) throw new Error("Choose an audio file or a saved memory.");
        const form = new FormData();
        form.set("personId", personId);
        form.set("title", title);
        form.set("narrative", text);
        form.set("tags", "transcribed");
        form.set("file", file);
        const s = await saveMemory(
          form,
          reviewedTranscript(text, segments, language),
        );
        router.refresh();
        router.push(`/archive/memories?storyId=${s.id}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save transcript.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="speech-workspace">
      <section className="panel speech-model">
        <div className="speech-model-heading">
          <Mic size={27} />
          <div>
            <h2>{tr("Offline speech model")}</h2>
            <p className="muted">
              {tr("Whisper Tiny · multilingual · runs on this device")}
            </p>
          </div>
          <span className="tag">
            {ready ? tr("Downloaded") : tr("Optional download")}
          </span>
        </div>
        <p className="muted">
          {tr(
            "The first download includes model weights and a local speech engine, roughly 100 MB. Only public model files are downloaded from Hugging Face. Recordings are never uploaded. After setup, transcription uses the saved model without network access.",
          )}
        </p>
        <div className="form-actions">
          {!ready ? (
            <button
              className="button primary"
              disabled={busy}
              onClick={download}
            >
              <Download size={17} />
              {tr("Download speech model")}
            </button>
          ) : (
            <>
              <span className="model-ready">
                <Check size={17} />
                {tr("Ready for offline use")}
              </span>
              <button
                className="text-button"
                disabled={busy}
                onClick={async () => {
                  if (
                    !confirm(
                      tr(
                        "Remove the downloaded speech model? Your recordings and saved transcripts will stay.",
                      ),
                    )
                  )
                    return;
                  worker.current?.terminate();
                  worker.current = null;
                  await caches.delete(SPEECH_CACHE);
                  await caches.delete(SPEECH_RUNTIME_CACHE);
                  setReady(false);
                  setStatus("Speech model removed.");
                }}
              >
                <Trash2 size={15} />
                {tr("Remove model")}
              </button>
            </>
          )}
          {busy && (
            <button className="button secondary" onClick={cancel}>
              <Square size={16} />
              {tr("Cancel")}
            </button>
          )}
        </div>
        {status && (
          <p className="speech-status" role="status">
            {busy && <Loader2 className="spin" size={17} />} {tr(status)}
          </p>
        )}
        {progress !== undefined && (
          <progress
            aria-label={tr("Model file download progress")}
            max={100}
            value={progress}
          />
        )}
      </section>
      <section className="panel editor-form">
        <h2>{tr("Choose a recording")}</h2>
        <label className="field">
          {tr("From your archive")}
          <select
            disabled={busy}
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setFile(undefined);
            }}
          >
            <option value="">{tr("Choose an audio or video memory")}</option>
            {audios.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {tr("Or choose a file from this device")}
          <input
            disabled={busy}
            type="file"
            accept="audio/*,video/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && f.size > 25 * 1024 * 1024) {
                setError("Choose a file smaller than 25 MB.");
                return;
              }
              setSelected("");
              setFile(f);
            }}
          />
        </label>
        {blob && <BlobAudio blob={blob} />}
        <label className="field">
          {tr("Spoken language")}
          <select
            disabled={busy}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {SPEECH_LANGUAGES.map(([id, label]) => (
              <option key={id} value={id}>
                {id === "auto"
                  ? tr("Detect language")
                  : `${INTERFACE_LANGUAGES.find((language) => language.name.toLowerCase() === id)?.nativeName || ({ spanish: "Español", french: "Français", german: "Deutsch" } as Record<string, string>)[id] || label} — ${label}`}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button primary"
          disabled={busy || !ready || !blob}
          onClick={transcribe}
        >
          <Play size={17} />
          {busy ? tr("Processing…") : tr("Transcribe on this device")}
        </button>
        <p className="tiny-muted">
          {tr(
            "Use a recording up to 25 MB and 30 minutes. Processing speed depends on your device. Short, clear recordings work best.",
          )}
        </p>
      </section>
      {text && (
        <section className="panel editor-form transcript-review">
          <h2>{tr("Review the transcript")}</h2>
          <p className="muted">
            {tr(
              "Automatic transcripts can contain errors. Edit names, dates, and wording before saving.",
            )}
          </p>
          {!segments.length && (
            <label className="field">
              {tr("Transcript")}
              <textarea
                rows={12}
                maxLength={90000}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
          )}
          {segments.length > 0 && (
            <div>
              <p className="tiny-muted">
                {tr(
                  "Edit each sentence below. Its playback time stays linked to the recording.",
                )}
              </p>
              <div className="transcript-segments">
                {segments.map((s, i) => (
                  <div key={i}>
                    <span>
                      {speechTime(s.timestamp[0])}
                      {s.timestamp[1] !== null
                        ? `–${speechTime(s.timestamp[1])}`
                        : ""}
                    </span>
                    <label className="field">
                      {tr("Transcript sentence")} {i + 1}
                      <textarea
                        rows={2}
                        maxLength={10000}
                        value={s.text}
                        onChange={(event) => {
                          const next = segments.map((segment, index) =>
                            index === i
                              ? { ...segment, text: event.target.value }
                              : segment,
                          );
                          setSegments(next);
                          setText(
                            next
                              .map((segment) => segment.text.trim())
                              .filter(Boolean)
                              .join(" "),
                          );
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
          {target ? (
            <p className="tiny-muted">
              {tr("The reviewed transcript will be appended to “")}
              {archive.stories.find((s) => s.id === target)?.title}
              {tr("”. Its existing story and recording are preserved.")}
            </p>
          ) : (
            <>
              <label className="field">
                {tr("Family member")}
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
              <label className="field">
                {tr("Memory title")}
                <input
                  value={title}
                  maxLength={500}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
            </>
          )}
          <button
            className="button primary"
            disabled={
              saving ||
              busy ||
              !text.trim() ||
              (!target && (!personId || !title.trim()))
            }
            onClick={save}
          >
            <Check size={17} />
            {saving
              ? tr("Saving…")
              : target
                ? tr("Append transcript to memory")
                : tr("Save transcript and recording")}
          </button>
        </section>
      )}
      {error && (
        <p className="status-message error" role="alert">
          {tr(error)}
        </p>
      )}
    </div>
  );
}
