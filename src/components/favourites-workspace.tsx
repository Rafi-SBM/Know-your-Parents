import { tr } from "@/lib/i18n";
import { useState } from "react";
import { Bookmark, Download, Play, Trash2, Check } from "lucide-react";
import type {
  FamilyArchive,
  FavouriteMoment,
  Story,
} from "@/lib/archive-types";
import { db, mediaUrl } from "@/lib/local-store";
import {
  saveFavourite,
  removeFavourite,
  parseClipTime,
} from "@/lib/favourites";
import { createAudioClip } from "@/lib/audio-clip";
import { speechTime } from "@/lib/audio";
import Link, { useRouter } from "@/lib/navigation";
import { MomentPlayer } from "./moment-player";
export function FavouriteEditor({
  story,
  archive,
}: {
  story: Story;
  archive: FamilyArchive;
}) {
  const [open, setOpen] = useState(false),
    [quote, setQuote] = useState(""),
    [note, setNote] = useState(""),
    [mediaId, setMediaId] = useState(""),
    [start, setStart] = useState("0:00"),
    [end, setEnd] = useState("0:15"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const recordings = archive.media.filter(
    (m) => story.mediaIds.includes(m.id) && ["audio", "video"].includes(m.type),
  );
  const router = useRouter();
  return (
    <section className="favourite-editor">
      <button
        className="button secondary"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Bookmark size={17} />
        {tr("Save a favourite moment")}
      </button>
      {open && (
        <form
          className="editor-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setMessage("");
            try {
              await saveFavourite(story.id, {
                quote,
                note,
                ...(mediaId
                  ? {
                      mediaId,
                      start: parseClipTime(start),
                      end: parseClipTime(end),
                    }
                  : {}),
              });
              router.refresh();
              setQuote("");
              setNote("");
              setMediaId("");
              setMessage(
                "Favourite saved. You can include it in your family book.",
              );
            } catch (e) {
              setMessage(
                e instanceof Error ? e.message : "Could not save this moment.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="field">
            {tr("A quote to keep")}
            <textarea
              rows={3}
              maxLength={2000}
              value={quote}
              required={!mediaId}
              onChange={(event) => setQuote(event.target.value)}
              placeholder={tr("Copy a favourite line from this memory")}
            />
          </label>
          <label className="field">
            {tr("A note optional")}
            <input
              maxLength={2000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          {recordings.length > 0 && (
            <>
              <label className="field">
                {tr("Audio highlight optional")}
                <select
                  value={mediaId}
                  onChange={(event) => setMediaId(event.target.value)}
                >
                  <option value="">{tr("Quote only")}</option>
                  {recordings.map((media) => (
                    <option key={media.id} value={media.id}>
                      {media.title}
                    </option>
                  ))}
                </select>
              </label>
              {mediaId && (
                <>
                  <audio
                    controls
                    preload="metadata"
                    src={mediaUrl(
                      recordings.find((m) => m.id === mediaId)!.url,
                    )}
                  />
                  <div className="form-row">
                    <label className="field">
                      {tr("Clip start")}
                      <input
                        value={start}
                        onChange={(event) => setStart(event.target.value)}
                        placeholder="0:00"
                        required
                      />
                    </label>
                    <label className="field">
                      {tr("Clip end")}
                      <input
                        value={end}
                        onChange={(event) => setEnd(event.target.value)}
                        placeholder="0:15"
                        required
                      />
                    </label>
                  </div>
                  <p className="tiny-muted">
                    {tr(
                      "Use minutes:seconds or seconds. Choose up to three minutes from this recording.",
                    )}
                  </p>
                </>
              )}
            </>
          )}
          <button className="button primary" disabled={busy}>
            <Check size={16} />
            {tr("Save moment")}
          </button>
        </form>
      )}
      {message && (
        <p className="status-message" role="status">
          {tr(message)}
        </p>
      )}
    </section>
  );
}
export function FavouriteCard({
  story,
  favourite,
  archive,
  removable = true,
}: {
  story: Story;
  favourite: FavouriteMoment;
  archive: FamilyArchive;
  removable?: boolean;
}) {
  const [playing, setPlaying] = useState(0),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  const media = archive.media.find((m) => m.id === favourite.mediaId);
  const person = archive.people.find((p) => p.id === story.personId);
  return (
    <article className="favourite-card">
      <span className="eyebrow">
        {person?.givenName} {person?.familyName}
      </span>
      {favourite.quote && <blockquote>{favourite.quote}</blockquote>}
      {favourite.note && <p>{favourite.note}</p>}
      <Link
        className="text-button"
        href={`/archive/memories?storyId=${story.id}`}
      >
        {story.title}
      </Link>
      {media &&
        favourite.start !== undefined &&
        favourite.end !== undefined && (
          <>
            <p className="tiny-muted">
              {tr("Audio highlight ·")}{" "}
              <bdi>
                {speechTime(favourite.start)}–{speechTime(favourite.end)}
              </bdi>
            </p>
            <div className="form-actions">
              <button
                className="button secondary"
                onClick={() => setPlaying((n) => n + 1)}
              >
                <Play size={16} />
                {tr("Play highlight")}
              </button>
              <button
                className="text-button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    const file = await db.files.get(media.url.slice(12));
                    if (!file)
                      throw new Error("The original recording is missing.");
                    const clip = await createAudioClip(
                      file.blob,
                      favourite.start!,
                      favourite.end!,
                    );
                    const url = URL.createObjectURL(clip);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `family-moment-${favourite.id}.wav`;
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 30000);
                  } catch (e) {
                    setError(
                      e instanceof Error
                        ? e.message
                        : "Could not prepare this clip.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <Download size={16} />
                {tr("Download clip")}
              </button>
            </div>
            {playing > 0 && (
              <MomentPlayer
                media={media}
                start={favourite.start}
                end={favourite.end}
                requestId={playing}
              />
            )}
          </>
        )}
      {removable && (
        <button
          className="text-button danger-text"
          disabled={busy}
          onClick={async () => {
            if (
              !confirm(
                tr(
                  "Remove this favourite? The memory and recording will stay in your archive.",
                ),
              )
            )
              return;
            try {
              await removeFavourite(story.id, favourite.id);
              router.refresh();
            } catch (e) {
              setError(
                e instanceof Error
                  ? e.message
                  : "Could not remove this favourite.",
              );
            }
          }}
        >
          <Trash2 size={15} />
          {tr("Remove favourite")}
        </button>
      )}
      {error && (
        <p role="alert" className="status-message error">
          {tr(error)}
        </p>
      )}
    </article>
  );
}
export function FavouritesWorkspace({ archive }: { archive: FamilyArchive }) {
  const favourites = archive.stories
    .flatMap((story) =>
      (story.favourites || []).map((favourite) => ({ story, favourite })),
    )
    .sort((a, b) => b.favourite.createdAt.localeCompare(a.favourite.createdAt));
  return (
    <>
      <p className="muted">
        {tr(
          "Keep a quote or a short recording close. Choose your favourites when creating a family book.",
        )}
      </p>
      {favourites.length ? (
        <div className="favourites-grid">
          {favourites.map(({ story, favourite }) => (
            <FavouriteCard
              archive={archive}
              story={story}
              favourite={favourite}
              key={favourite.id}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Bookmark size={38} />
          <h2>{tr("Your favourite moments will appear here")}</h2>
          <p>
            {tr(
              "Open a memory to save a quote or an audio highlight. You can also bookmark a transcript sentence.",
            )}
          </p>
          <Link className="button primary" href="/archive/memories">
            {tr("Browse memories")}
          </Link>
        </div>
      )}
    </>
  );
}
