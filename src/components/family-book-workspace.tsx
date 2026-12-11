import { tr } from "@/lib/i18n";
import { useMemo, useState } from "react";
import { Download, Printer, BookOpen } from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import {
  selectBookChapters,
  bookPhotos,
  buildBookHtml,
  BOOK_CSS,
  type BookOptions,
} from "@/lib/family-book";
import { db, mediaUrl, downloadFile, blobToDataUrl } from "@/lib/local-store";
import { createAudioClip } from "@/lib/audio-clip";
import { speechTime } from "@/lib/audio";
import { photoDate } from "@/lib/photos";
export function FamilyBookWorkspace({ archive }: { archive: FamilyArchive }) {
  const [options, setOptions] = useState<BookOptions>({
    title: "Our family stories",
    subtitle: archive.owner.displayName,
    personIds: archive.people.map((p) => p.id),
    storyIds: archive.stories.map((s) => s.id),
    includePhotos: true,
    includeTimeline: true,
    favouriteIds: archive.stories.flatMap((story) =>
      (story.favourites || []).map((f) => f.id),
    ),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const chapters = useMemo(
    () => selectBookChapters(archive, options),
    [archive, options],
  );
  const storyCount = chapters.reduce((n, c) => n + c.stories.length, 0);
  const eligible = archive.stories.filter((s) =>
    options.personIds.includes(s.personId),
  );
  function toggle(key: "personIds" | "storyIds" | "favouriteIds", id: string) {
    setOptions((o) => ({
      ...o,
      [key]: (o[key] || []).includes(id)
        ? (o[key] || []).filter((x) => x !== id)
        : [...(o[key] || []), id],
    }));
  }
  async function download() {
    setBusy(true);
    setError("");
    try {
      const images: Record<string, string> = {};
      if (options.includePhotos)
        for (const c of chapters)
          for (const s of c.stories)
            for (const photo of bookPhotos(archive, s)) {
              const file = await db.files.get(photo.url.slice(12));
              if (!file)
                throw new Error(`Photo attachment is missing: ${photo.title}`);
              const bytes = new Uint8Array(await file.blob.arrayBuffer());
              let binary = "";
              for (let i = 0; i < bytes.length; i += 8192)
                binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
              images[photo.id] =
                `data:${file.blob.type};base64,${btoa(binary)}`;
            }
      for (const chapter of chapters)
        for (const { favourite } of chapter.highlights) {
          if (
            !favourite.mediaId ||
            favourite.start === undefined ||
            favourite.end === undefined
          )
            continue;
          const media = archive.media.find((m) => m.id === favourite.mediaId);
          const file = media
            ? await db.files.get(media.url.slice(12))
            : undefined;
          if (!file) throw new Error("A favourite recording is missing.");
          images[`clip:${favourite.id}`] = await blobToDataUrl(
            await createAudioClip(file.blob, favourite.start, favourite.end),
          );
        }
      downloadFile(
        buildBookHtml(archive, options, images),
        `${options.title.replace(/[^a-z0-9_-]/gi, "-") || "family-book"}.html`,
        "text/html;charset=utf-8",
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not export the book. Try selecting fewer photos.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="book-workspace">
      <aside className="panel book-controls">
        <h2>{tr("Create a family book")}</h2>
        <div className="editor-form">
          <label className="field">
            {tr("Book title")}
            <input
              maxLength={200}
              value={options.title}
              onChange={(e) =>
                setOptions({ ...options, title: e.target.value })
              }
            />
          </label>
          <label className="field">
            {tr("Subtitle")}
            <input
              maxLength={300}
              value={options.subtitle}
              onChange={(e) =>
                setOptions({ ...options, subtitle: e.target.value })
              }
            />
          </label>
          <fieldset className="book-selection">
            <legend>{tr("People")}</legend>
            <div className="selection-actions">
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  setOptions({
                    ...options,
                    personIds: archive.people.map((p) => p.id),
                  })
                }
              >
                {tr("Select all")}
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => setOptions({ ...options, personIds: [] })}
              >
                {tr("Clear")}
              </button>
            </div>
            {archive.people.length ? (
              archive.people.map((p) => (
                <label className="checkbox-label" key={p.id}>
                  <input
                    type="checkbox"
                    checked={options.personIds.includes(p.id)}
                    onChange={() => toggle("personIds", p.id)}
                  />
                  <span>
                    {p.givenName} {p.familyName}
                  </span>
                </label>
              ))
            ) : (
              <p className="tiny-muted">
                {tr("Add people to your archive to create a book.")}
              </p>
            )}
          </fieldset>
          <fieldset className="book-selection">
            <legend>
              {tr("Memories (")}
              {eligible.length})
            </legend>
            <div className="selection-actions">
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  setOptions({
                    ...options,
                    storyIds: eligible.map((s) => s.id),
                  })
                }
              >
                {tr("Select all")}
              </button>
              <button
                type="button"
                className="text-button"
                onClick={() => setOptions({ ...options, storyIds: [] })}
              >
                {tr("Clear")}
              </button>
            </div>
            <div className="book-story-selection">
              {eligible.map((s) => (
                <label className="checkbox-label" key={s.id}>
                  <input
                    type="checkbox"
                    checked={options.storyIds.includes(s.id)}
                    onChange={() => toggle("storyIds", s.id)}
                  />
                  <span>
                    {s.title}
                    <small>
                      {
                        archive.people.find((p) => p.id === s.personId)
                          ?.givenName
                      }
                    </small>
                  </span>
                </label>
              ))}
            </div>
            {!eligible.length && (
              <p className="tiny-muted">
                {tr("No memories for the selected people.")}
              </p>
            )}
          </fieldset>
          <fieldset className="book-selection">
            <legend>{tr("Favourite moments")}</legend>
            <div className="book-story-selection">
              {archive.stories
                .filter((story) => options.personIds.includes(story.personId))
                .flatMap((story) =>
                  (story.favourites || []).map((favourite) => (
                    <label className="checkbox-label" key={favourite.id}>
                      <input
                        type="checkbox"
                        checked={
                          options.favouriteIds?.includes(favourite.id) || false
                        }
                        onChange={() => toggle("favouriteIds", favourite.id)}
                      />
                      <span>
                        {favourite.quote || tr("Audio highlight")}
                        <small>{story.title}</small>
                      </span>
                    </label>
                  )),
                )}
            </div>
            <p className="tiny-muted">
              {tr(
                "Choose highlights independently of full memories. Audio clips play in the downloaded HTML book; printed copies show the quote and recording times.",
              )}
            </p>
          </fieldset>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includePhotos}
              onChange={(e) =>
                setOptions({ ...options, includePhotos: e.target.checked })
              }
            />
            {tr("Include photographs")}
          </label>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={options.includeTimeline}
              onChange={(e) =>
                setOptions({ ...options, includeTimeline: e.target.checked })
              }
            />
            {tr("Include family milestones")}
          </label>
          <p className="tiny-muted">
            {tr(
              "Only selected people, memories, and highlights appear in the book. Original recordings remain in the archive.",
            )}
          </p>
          <button
            className="button primary"
            disabled={!chapters.length || busy}
            onClick={() => window.print()}
          >
            <Printer size={17} />
            {tr("Print / save PDF")}
          </button>
          <button
            className="button secondary"
            disabled={!chapters.length || busy}
            onClick={download}
          >
            <Download size={17} />
            {busy ? tr("Preparing book…") : tr("Download printable book")}
          </button>
          <p className="tiny-muted">
            {tr(
              "The downloaded HTML book includes its photos and selected short audio clips, and opens offline. Use your browser’s Print command to save it as a PDF.",
            )}
          </p>
          {error && (
            <p className="status-message error" role="alert">
              {tr(error)}
            </p>
          )}
        </div>
      </aside>
      <section className="book-preview">
        <div className="book-preview-label">
          <BookOpen size={18} />
          <span>
            {tr("Book preview ·")} {chapters.length} {tr("people ·")}{" "}
            {storyCount} {tr("memories")}
          </span>
        </div>
        <style>{BOOK_CSS.replaceAll("body{", ".book-print{")}</style>
        <div className="book-print">
          <section className="book-cover">
            <span className="book-kicker">{tr("A family archive")}</span>
            <h2>{options.title || tr("Our family stories")}</h2>
            <p>{options.subtitle}</p>
            <span className="book-counts">
              {chapters.length} {tr("people ·")} {storyCount} {tr("memories")}
            </span>
          </section>
          {chapters.map(({ person, stories, events, highlights }) => (
            <section className="book-chapter" key={person.id}>
              <header className="book-chapter-heading">
                <h2>
                  {person.preferredName ||
                    `${person.givenName} ${person.familyName}`}
                </h2>
                <div className="book-person-details">
                  {[
                    person.relationshipToYou,
                    person.birthDate
                      ? `Born ${person.birthDate.slice(0, 10)}`
                      : "",
                    person.birthPlace,
                    !person.isLiving
                      ? person.deathDate
                        ? `Died ${person.deathDate.slice(0, 10)}`
                        : tr("In memory")
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </header>
              {person.biography && (
                <p className="book-bio">{person.biography}</p>
              )}
              {stories.map((s) => (
                <article key={s.id} className="book-story">
                  <h3>{s.title}</h3>
                  <div className="book-story-meta">
                    {[
                      s.interview?.topic,
                      s.narratorName ? `Told by ${s.narratorName}` : "",
                      `Saved ${s.capturedAt.slice(0, 10)}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                  <div className="book-narrative">{s.narrative}</div>
                  {options.includePhotos &&
                    bookPhotos(archive, s).map((m) => (
                      <figure key={m.id} className="book-photo">
                        <img src={mediaUrl(m.url)} alt={m.title} />
                        <figcaption>
                          {[photoDate(m.photo), m.photo?.place]
                            .filter(Boolean)
                            .join(" · ")}
                        </figcaption>
                      </figure>
                    ))}
                </article>
              ))}
              {highlights.length > 0 && (
                <section className="book-highlights">
                  <h3>{tr("Favourite moments")}</h3>
                  {highlights.map(({ story, favourite }) => (
                    <aside className="book-highlight" key={favourite.id}>
                      <span className="book-story-meta">
                        {tr("Favourite moment ·")} {story.title}
                      </span>
                      {favourite.quote && (
                        <blockquote>{favourite.quote}</blockquote>
                      )}
                      {favourite.note && <p>{favourite.note}</p>}
                      {favourite.mediaId &&
                        favourite.start !== undefined &&
                        favourite.end !== undefined && (
                          <p className="book-story-meta">
                            {tr("Audio highlight ·")}{" "}
                            <bdi>
                              {speechTime(favourite.start)}–
                              {speechTime(favourite.end)}
                            </bdi>
                          </p>
                        )}
                    </aside>
                  ))}
                </section>
              )}
              {events.length > 0 && (
                <section className="book-events">
                  <h3>{tr("Milestones")}</h3>
                  {events.map((e) => (
                    <div key={e.id}>
                      <time>{e.date?.slice(0, 10) || tr("Undated")}</time>
                      <span>
                        {e.description}
                        {e.place ? ` · ${e.place}` : ""}
                      </span>
                    </div>
                  ))}
                </section>
              )}
            </section>
          ))}
          <footer className="book-endnote">
            {tr(
              "A copy of the stories selected from your family archive. Original recordings remain in the archive.",
            )}
          </footer>
        </div>
      </section>
    </div>
  );
}
