import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import { Plus, ArrowLeft, X, Check, ImagePlus, Pencil } from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import { mediaUrl } from "@/lib/local-store";
import { savePhotoStory, photoDate, type PhotoDetails } from "@/lib/photos";
import { VoiceRecorder, BlobAudio } from "./voice-recorder";
import Link, { useRouter } from "@/lib/navigation";
export function PhotoStoriesWorkspace({ archive }: { archive: FamilyArchive }) {
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const photos = archive.media.filter((m) => m.type === "photo");
  if (editing !== undefined)
    return (
      <PhotoEditor
        key={editing || "new"}
        archive={archive}
        mediaId={editing || undefined}
        back={() => setEditing(undefined)}
      />
    );
  return (
    <>
      <div className="tool-actions">
        <button
          className="button primary"
          disabled={!archive.people.length}
          onClick={() => setEditing(null)}
        >
          <Plus size={17} />
          Add photo story
        </button>
      </div>
      {!archive.people.length && (
        <p className="gentle-note">
          Add a family member in{" "}
          <Link className="text-button" href="/archive/people">
            People
          </Link>{" "}
          before creating a photo story.
        </p>
      )}
      {photos.length ? (
        <div className="photo-grid">
          {photos.map((m) => {
            const s = archive.stories.find((s) => s.mediaIds.includes(m.id));
            return (
              <article key={m.id} className="photo-collection-card">
                <Link href={`/archive/memories?storyId=${s?.id || ""}`}>
                  <img src={mediaUrl(m.url)} alt={m.title} />
                </Link>
                <div>
                  <h2>{s?.title || m.title}</h2>
                  <p className="muted">
                    {[photoDate(m.photo), m.photo?.place]
                      .filter(Boolean)
                      .join(" · ") || "Add a date, place, or people"}
                  </p>
                  {s && (
                    <button
                      className="text-button"
                      onClick={() => setEditing(m.id)}
                    >
                      <Pencil size={15} />
                      Edit photo details
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <ImagePlus size={48} />
          <h2>Give old photos some context</h2>
          <p>
            Add a photo, identify the people in it, and record the story behind
            the moment.
          </p>
          <button
            className="button primary"
            disabled={!archive.people.length}
            onClick={() => setEditing(null)}
          >
            Add your first photo
          </button>
        </div>
      )}
    </>
  );
}
function PhotoEditor({
  archive,
  mediaId,
  back,
}: {
  archive: FamilyArchive;
  mediaId?: string;
  back: () => void;
}) {
  const router = useRouter();
  const original = archive.media.find((m) => m.id === mediaId);
  const story = original
    ? archive.stories.find((s) => s.mediaIds.includes(original.id))
    : undefined;
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState(
    original ? mediaUrl(original.url) : "",
  );
  const [details, setDetails] = useState<PhotoDetails>(
    original?.photo || { approximate: false, people: [] },
  );
  const [tagPerson, setTagPerson] = useState(archive.people[0]?.id || "");
  const [personId, setPersonId] = useState(
    story?.personId || archive.people[0]?.id || "",
  );
  const [title, setTitle] = useState(story?.title || "");
  const [narrative, setNarrative] = useState(story?.narrative || "");
  const [audio, setAudio] = useState<File>();
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(Boolean(original));
  useEffect(() => {
    if (!photo) return;
    const u = URL.createObjectURL(photo);
    setPreview(u);
    setLoaded(false);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  function tag(x: number, y: number) {
    if (!tagPerson) return;
    setDetails((d) => ({
      ...d,
      people: [
        ...d.people.filter((t) => t.personId !== tagPerson),
        {
          personId: tagPerson,
          x: Math.max(0, Math.min(1, x)),
          y: Math.max(0, Math.min(1, y)),
        },
      ],
    }));
  }
  function placeTag(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    tag((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await savePhotoStory({
        personId,
        title,
        narrative,
        details,
        photo,
        narration: audio,
        storyId: story?.id,
        mediaId,
        expectedVersion: archive.updatedAt,
      });
      router.refresh();
      router.push(`/archive/memories?storyId=${saved.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save photo story.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="photo-editor" onSubmit={save}>
      <button
        className="text-button"
        type="button"
        disabled={recording}
        onClick={back}
      >
        <ArrowLeft size={17} />
        All photo stories
      </button>
      <div className="photo-editor-grid">
        <section className="panel">
          <h2>{original ? "Photo details" : "Choose a photo"}</h2>
          {!original && (
            <label className="field">
              Photograph
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                required
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f && f.size > 25 * 1024 * 1024) {
                    setError("Choose a photo smaller than 25 MB.");
                    return;
                  }
                  setPhoto(f);
                  setDetails((d) => ({ ...d, people: [] }));
                  if (f && !title) setTitle(f.name.replace(/\.[^.]+$/, ""));
                }}
              />
            </label>
          )}
          {preview && (
            <>
              <p className="tiny-muted">
                Select a person, then click their position in the photo. You can
                move a tag by placing it again.
              </p>
              <div
                className="photo-stage editable"
                onClick={placeTag}
                role="group"
                aria-label="Photo with position tags"
              >
                <img
                  src={preview}
                  alt={title || "Photo to annotate"}
                  onLoad={() => setLoaded(true)}
                  onError={() => {
                    setLoaded(false);
                    setError(
                      "This image could not be displayed. Choose a supported image format.",
                    );
                  }}
                />
                {details.people.map((t, i) => (
                  <button
                    key={t.personId}
                    type="button"
                    className="photo-pin"
                    style={{ left: `${t.x * 100}%`, top: `${t.y * 100}%` }}
                    title={
                      archive.people.find((p) => p.id === t.personId)?.givenName
                    }
                    aria-label={`Remove photo tag ${i + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetails((d) => ({
                        ...d,
                        people: d.people.filter(
                          (p) => p.personId !== t.personId,
                        ),
                      }));
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="photo-tag-controls">
                <label className="field">
                  Person to identify
                  <select
                    value={tagPerson}
                    onChange={(e) => setTagPerson(e.target.value)}
                  >
                    {archive.people.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.givenName} {p.familyName}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => tag(0.5, 0.5)}
                >
                  Add tag at center
                </button>
              </div>
              <div className="tag-list">
                {details.people.map((t, i) => {
                  const p = archive.people.find((p) => p.id === t.personId);
                  return (
                    <span className="tag" key={t.personId}>
                      {i + 1}. {p?.givenName} {p?.familyName}
                      <button
                        type="button"
                        aria-label={`Remove ${p?.givenName} tag`}
                        onClick={() =>
                          setDetails((d) => ({
                            ...d,
                            people: d.people.filter(
                              (x) => x.personId !== t.personId,
                            ),
                          }))
                        }
                      >
                        <X size={13} />
                      </button>
                    </span>
                  );
                })}
              </div>
            </>
          )}
          <div className="field-grid">
            <label className="field">
              Date taken <span className="optional">optional</span>
              <input
                placeholder="1974, 1974-06, or 1974-06-15"
                value={details.takenAt || ""}
                onChange={(e) =>
                  setDetails({
                    ...details,
                    takenAt: e.target.value || undefined,
                  })
                }
              />
            </label>
            <label className="field">
              Location <span className="optional">optional</span>
              <input
                placeholder="A town, street, or place"
                maxLength={500}
                value={details.place || ""}
                onChange={(e) =>
                  setDetails({ ...details, place: e.target.value })
                }
              />
            </label>
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={details.approximate}
              onChange={(e) =>
                setDetails({ ...details, approximate: e.target.checked })
              }
            />
            The date is approximate
          </label>
        </section>
        <section className="panel editor-form">
          <h2>The story behind the photo</h2>
          <label className="field">
            Family member
            <select
              value={personId}
              required
              onChange={(e) => setPersonId(e.target.value)}
            >
              {archive.people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.givenName} {p.familyName}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Title
            <input
              required
              maxLength={500}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="field">
            What was happening?
            <textarea
              rows={6}
              maxLength={100000}
              value={narrative}
              onChange={(e) => setNarrative(e.target.value)}
              placeholder="Who was there? What do they remember about this day?"
            />
          </label>
          <div>
            <h3>Audio narration</h3>
            <p className="tiny-muted">
              Ask someone to describe the photo in their own words.
            </p>
            <VoiceRecorder
              label="Record narration"
              onActiveChange={setRecording}
              onClip={(file) => setAudio(file)}
            />
            {audio && (
              <div className="answer-recording">
                <BlobAudio blob={audio} />
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Remove narration"
                  onClick={() => setAudio(undefined)}
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </div>
          <button
            className="button primary"
            disabled={busy || recording || !loaded}
          >
            <Check size={17} />
            {busy ? "Saving…" : "Save photo story"}
          </button>
          {error && (
            <p className="status-message error" role="alert">
              {error}
            </p>
          )}
        </section>
      </div>
    </form>
  );
}
