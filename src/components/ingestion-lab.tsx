"use client";

import { ChangeEvent, DragEvent, FormEvent, useMemo, useRef, useState } from "react";

import { Person, Story } from "@/lib/archive-types";
import {
  CommitIngestionResult,
  IngestionPreview,
  PreviewArchiveInput,
} from "@/lib/ingestion-types";

type IngestionLabProps = {
  people: Person[];
  onArchiveCommitted?: (result: CommitIngestionResult) => void;
  initialPrompt?: string;
};

type Draft = {
  personId: string;
  title: string;
  narratorName: string;
  privacy: Story["privacy"];
};

const defaultDraft: Draft = {
  personId: "",
  title: "",
  narratorName: "",
  privacy: "family",
};

function getPersonLabel(person: Person): string {
  return person.preferredName?.trim() || `${person.givenName} ${person.familyName}`.trim();
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; details?: string };
    return [data.error, data.details].filter(Boolean).join(" ");
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export function IngestionLab({ people, onArchiveCommitted, initialPrompt = "" }: IngestionLabProps) {
  const [draft, setDraft] = useState<Draft>({
    ...defaultDraft,
    personId: people[0]?.id ?? "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [writtenMemory, setWrittenMemory] = useState(initialPrompt);
  const [preview, setPreview] = useState<IngestionPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const sortedPeople = useMemo(
    () =>
      [...people].sort((a, b) =>
        getPersonLabel(a).toLowerCase().localeCompare(getPersonLabel(b).toLowerCase())
      ),
    [people]
  );

  function onSelectFile(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setSelectedFile(nextFile);
    setPreview(null);
    setMessage("");
  }

  function onDropFile(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const nextFile = event.dataTransfer.files?.[0] ?? null;
    setSelectedFile(nextFile);
    setPreview(null);
    setMessage(nextFile ? "File dropped. Generate a preview to run the ingestion pipeline." : "");
  }

  function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage("Voice capture is not supported in this browser. Upload an audio file instead.");
      return;
    }
    void navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const recorder = new MediaRecorder(stream);
      recordingChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordingChunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(recordingChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setSelectedFile(new File([blob], `voice-memory-${new Date().toISOString().slice(0, 10)}.webm`, { type: blob.type }));
        setPreview(null);
        setMessage("Voice memory captured. Add a title if you like, then generate a preview.");
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => setRecordingSeconds((seconds) => seconds + 1), 1000);
    }).catch(() => setMessage("Microphone access was not granted. You can still upload an audio file."));
  }

  function stopRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = null;
    setRecording(false);
  }

  async function onGeneratePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const sourceFile = selectedFile ?? (writtenMemory.trim()
      ? new File([writtenMemory.trim()], "written-memory.txt", { type: "text/plain" })
      : null);

    if (!sourceFile) {
      setMessage("Write a memory, choose a source file, or record a voice memory first.");
      return;
    }

    if (!draft.personId) {
      setMessage("Choose who this source belongs to.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.set("file", sourceFile);
      formData.set("personId", draft.personId);
      formData.set("title", draft.title);
      formData.set("narratorName", draft.narratorName);
      formData.set("privacy", draft.privacy);

      const response = await fetch("/api/ingest/preview", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as { preview: IngestionPreview };
      setPreview(data.preview);
      setMessage("Preview ready. Review the extracted chunks before committing them into the archive.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to generate ingestion preview."
      );
    } finally {
      setBusy(false);
    }
  }

  async function onCommitPreview() {
    if (!preview) {
      return;
    }

    setCommitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/ingest/commit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          preview,
          personId: draft.personId,
          title: draft.title || undefined,
          narratorName: draft.narratorName || undefined,
          privacy: draft.privacy,
        } satisfies PreviewArchiveInput & { preview: IngestionPreview }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const result = (await response.json()) as CommitIngestionResult;
      onArchiveCommitted?.(result);
      setPreview(null);
      setSelectedFile(null);
      setWrittenMemory("");
      setDraft({
        ...defaultDraft,
        personId: draft.personId,
      });
      setMessage("Ingestion committed. A story, source, and media record were added to the archive.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to commit preview.");
    } finally {
      setCommitting(false);
    }
  }

  return (
    <section className="ky-card ky-ingest-card">
      <div className="ky-list-head">
        <div>
          <p className="ky-kicker">Ingestion lab</p>
          <h3>Upload a source and turn it into archive-ready memory.</h3>
        </div>
        <span className="ky-data-pill">Ready to preserve</span>
      </div>

      <p className="ky-ingest-intro">
        This replaces the old manual story-builder-first flow with a real upload
        dropzone. The pipeline stores the file, tries transcription or OCR through
        the backend, chunks the content, normalizes metadata, and then commits the
        result into the archive.
      </p>

      <form className="ky-ingest-form" onSubmit={onGeneratePreview}>
        <div className="ky-row">
          <label>
            Person
            <select
              value={draft.personId}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  personId: event.target.value,
                }))
              }
              required
            >
              <option value="">Choose a person</option>
              {sortedPeople.map((person) => (
                <option key={person.id} value={person.id}>
                  {getPersonLabel(person)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Privacy
            <select
              value={draft.privacy}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  privacy: event.target.value as Story["privacy"],
                }))
              }
            >
              <option value="private">Private</option>
              <option value="family">Family</option>
              <option value="public">Public</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-2 text-sm font-semibold text-[#1F2421]">
          Write a memory
          <textarea
            value={writtenMemory}
            onChange={(event) => setWrittenMemory(event.target.value)}
            rows={5}
            placeholder="Capture the story in your own words, or use the prompt from the previous page."
            className="google-input min-h-32 resize-y text-sm font-normal"
          />
          <span className="text-xs font-normal text-[#6D726E]">Text is processed locally and can be previewed before it is saved.</span>
        </label>

        <div className="ky-row">
          <label>
            Story title override
            <input
              value={draft.title}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Optional. Leave blank to use the extracted suggestion."
            />
          </label>

          <label>
            Narrator or source owner
            <input
              value={draft.narratorName}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  narratorName: event.target.value,
                }))
              }
              placeholder="Optional narrator name"
            />
          </label>
        </div>

        <div
          className={`p-8 rounded-2xl border-2 border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center text-center gap-2 ${
            dragActive
              ? "border-[#8AB4F8] bg-[#1A73E8]/10"
              : "border-[#D7E6FF] bg-[#F7F9FC] hover:border-[#1877F2]"
          }`}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragActive(false);
          }}
          onDrop={onDropFile}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <svg aria-hidden="true" className="h-8 w-8 text-[#8AB4F8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/></svg>
          <strong className="text-base text-[#111827]">
            {selectedFile ? selectedFile.name : "Drop audio, PDF, image, or transcript here"}
          </strong>
          <p className="text-xs text-[#6B7280]">Click to browse or drag a file into the local archive pipeline.</p>
          <small className="text-[11px] font-mono text-[#1877F2]">
            Supports: text, markdown, JSON, SRT, VTT, PDF, faster-whisper audio, and OCR document scanning.
          </small>
          <input
            ref={inputRef}
            type="file"
            accept=".txt,.md,.json,.srt,.vtt,.csv,.pdf,image/*,audio/*,video/*"
            onChange={onSelectFile}
            hidden
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D7E6FF] bg-[#EAF2FF] p-4">
          <div>
            <p className="text-sm font-semibold text-[#1F2421]">Record directly from this device</p>
            <p className="text-xs text-[#6D726E]">Best for a quick answer while sitting with a parent.</p>
          </div>
          <button type="button" onClick={recording ? stopRecording : startRecording} className={`rounded-xl px-4 py-2 text-sm font-semibold ${recording ? "bg-[#D93025] text-white" : "bg-[#1877F2] text-white"}`}>
            {recording ? `Stop recording · ${String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:${String(recordingSeconds % 60).padStart(2, "0")}` : "Start voice recording"}
          </button>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={busy || people.length === 0}
            className="google-btn-primary text-sm px-6 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA] disabled:opacity-50"
          >
            {busy ? "Generating preview..." : "Generate Preview"}
          </button>
        </div>
      </form>

      {message ? (
        <p className="ky-message" aria-live="polite">
          {message}
        </p>
      ) : null}

      {preview ? (
        <div className="ky-ingest-preview">
          <div className="ky-overview-grid ky-ingest-stats">
            <article className="ky-stat-card">
              <p className="ky-stat-label">Modality</p>
              <h2>{preview.modality}</h2>
              <p>{preview.originalFileName}</p>
            </article>
            <article className="ky-stat-card">
              <p className="ky-stat-label">Text extracted</p>
              <h2>{preview.textLength}</h2>
              <p>Characters available for downstream chunking and retrieval.</p>
            </article>
            <article className="ky-stat-card">
              <p className="ky-stat-label">Chunks</p>
              <h2>{preview.chunks.length}</h2>
              <p>Local preview chunks ready for a future vector pipeline.</p>
            </article>
            <article className="ky-stat-card">
              <p className="ky-stat-label">Years found</p>
              <h2>{preview.inferredYears.length}</h2>
              <p>{preview.inferredYears.join(", ") || "No year anchors yet"}</p>
            </article>
          </div>

          <div className="ky-data-layout">
            <article className="ky-card">
              <p className="ky-kicker">Extraction summary</p>
              <h4>{preview.suggestedStoryTitle}</h4>
              <p className="ky-ingest-summary">{preview.summary}</p>
              <div className="ky-meta-row">
                <span>{preview.sourceTitle}</span>
                <span>{preview.mimeType}</span>
              </div>
              <div className="ky-meta-row">
                <span>{preview.extractionMethod || "local"}</span>
                <span>{preview.normalizationMethod || "heuristic"}</span>
              </div>
              <div className="ky-chip-grid">
                {preview.suggestedTags.length > 0 ? (
                  preview.suggestedTags.map((tag) => (
                    <span key={tag} className="ky-data-pill">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="ky-data-pill">No tags inferred yet</span>
                )}
                {preview.suggestedPlaces?.map((place) => (
                  <span key={place} className="ky-data-pill">
                    place:{place}
                  </span>
                ))}
              </div>
            </article>

            <article className="ky-card">
              <p className="ky-kicker">Pipeline notes</p>
              <h4>Warnings and next upgrades</h4>
              <div className="ky-story-list">
                {(preview.warnings.length > 0
                  ? preview.warnings
                  : [
                      "No pipeline warnings. This source is ready to commit into the archive as a story, source citation, and media record.",
                    ]
                ).map((warning) => (
                  <article key={warning} className="ky-story-card">
                    <p>{warning}</p>
                  </article>
                ))}
                {(preview.processingStages ?? []).map((stage) => (
                  <article key={stage} className="ky-story-card">
                    <p>{stage}</p>
                  </article>
                ))}
              </div>
            </article>
          </div>

          <div className="ky-story-list">
            {preview.chunks.length > 0 ? (
              preview.chunks.map((chunk) => (
                <article key={chunk.index} className="ky-story-card">
                  <div className="ky-list-top">
                    <h4>Chunk {chunk.index + 1}</h4>
                    <span className="ky-data-pill">{chunk.characterCount} chars</span>
                  </div>
                  <p>{chunk.text}</p>
                </article>
              ))
            ) : (
              <article className="ky-story-card">
                <p>
                  No text chunks yet. The file is still stored, which is useful for the
                  next pipeline stage when transcription or OCR is connected.
                </p>
              </article>
            )}
          </div>

          <div className="ky-actions">
            <button onClick={onCommitPreview} disabled={committing}>
              {committing ? "Committing..." : "Commit to archive"}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
