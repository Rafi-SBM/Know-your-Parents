import type {
  FamilyArchive,
  Person,
  Story,
  LifeEvent,
  MediaAsset,
  FavouriteMoment,
} from "./archive-types";
import { photoDate } from "./photos";
import { speechTime } from "./audio";
export interface BookOptions {
  title: string;
  subtitle: string;
  personIds: string[];
  storyIds: string[];
  includePhotos: boolean;
  includeTimeline: boolean;
  favouriteIds?: string[];
}
export interface BookChapter {
  person: Person;
  stories: Story[];
  events: LifeEvent[];
  highlights: { story: Story; favourite: FavouriteMoment }[];
}
export function selectBookChapters(
  archive: FamilyArchive,
  options: BookOptions,
): BookChapter[] {
  const people = new Set(options.personIds),
    stories = new Set(options.storyIds);
  return archive.people
    .filter((p) => people.has(p.id))
    .map((person) => ({
      person,
      highlights: archive.stories
        .filter((s) => s.personId === person.id)
        .flatMap((story) =>
          (story.favourites || [])
            .filter((f) => options.favouriteIds?.includes(f.id))
            .map((favourite) => ({ story, favourite })),
        ),
      stories: archive.stories
        .filter((s) => s.personId === person.id && stories.has(s.id))
        .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt)),
      events: options.includeTimeline
        ? archive.events
            .filter((e) => e.personId === person.id)
            .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"))
        : [],
    }));
}
export function bookPhotos(archive: FamilyArchive, story: Story) {
  return archive.media.filter(
    (m) => m.type === "photo" && story.mediaIds.includes(m.id),
  );
}
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const displayName = (p: Person) =>
  p.preferredName || `${p.givenName} ${p.familyName}`.trim();
export const BOOK_CSS = `*{box-sizing:border-box}body{font-family:Georgia,'Times New Roman',serif;color:#222;background:#fff;margin:0;line-height:1.7}.book-print{max-width:780px;margin:auto;padding:48px}.book-cover{min-height:780px;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:70px 24px;border-bottom:1px solid #ddd}.book-cover .book-kicker{font:12px Arial,sans-serif;letter-spacing:2px;color:#666;text-transform:uppercase}.book-cover h1,.book-cover h2{font-size:48px;line-height:1.15;font-weight:400;margin:28px 0}.book-cover p{font-size:19px;color:#666}.book-cover .book-counts{font:12px Arial,sans-serif;margin-top:64px;color:#777}.book-chapter{padding-top:48px}.book-chapter-heading{border-bottom:1px solid #bbb;padding-bottom:24px;margin-bottom:28px}.book-chapter h2{font-size:32px;line-height:1.3;font-weight:400;margin:0 0 10px}.book-person-details{font:12px Arial,sans-serif;color:#666;line-height:1.8}.book-bio{font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}.book-story{margin:36px 0}.book-story h3{font-size:23px;line-height:1.4;font-weight:400;margin:0 0 10px}.book-story-meta{font:11px Arial,sans-serif;color:#777;margin-bottom:16px}.book-narrative{font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}.book-photo{margin:24px 0}.book-photo img{max-width:100%;max-height:560px;display:block;margin:auto;object-fit:contain}.book-photo figcaption{font:11px Arial,sans-serif;text-align:center;line-height:1.7;color:#666;padding-top:10px}.book-events{margin:28px 0;border-top:1px solid #ddd;padding-top:18px}.book-events h3{font-size:20px;font-weight:400}.book-events>div{display:flex;gap:20px;margin:14px 0;font-size:14px}.book-events time{min-width:90px;color:#666}.book-highlight{padding:20px;border-left:2px solid #a8c7fa;margin:24px 0;background:#f6f8fc;break-inside:avoid}.book-highlight blockquote{font-size:21px;line-height:1.5;margin:15px 0;white-space:pre-wrap;overflow-wrap:anywhere}.book-highlight p{white-space:pre-wrap;overflow-wrap:anywhere}.book-highlight audio{width:100%;margin-top:14px}.book-endnote{font:11px Arial,sans-serif;color:#777;border-top:1px solid #ddd;margin-top:64px;padding-top:18px;text-align:center}@page{size:A4;margin:18mm}@media print{.book-highlight audio,.book-audio-controls{display:none}body{margin:0}.book-print{max-width:none;margin:0;padding:0}.book-cover{min-height:235mm;border:0;break-after:page}.book-cover h1,.book-cover h2{font-size:42px}.book-chapter{break-before:page;padding-top:0}.book-story h3,.book-chapter-heading,.book-events h3{break-after:avoid}.book-photo{break-inside:avoid}.book-photo img{max-height:165mm}p{orphans:3;widows:3}.book-events>div{break-inside:avoid}}`;
export function buildBookHtml(
  archive: FamilyArchive,
  options: BookOptions,
  images: Record<string, string> = {},
) {
  const chapters = selectBookChapters(archive, options);
  if (!chapters.length)
    throw new Error("Select at least one person for your family book.");
  const count = chapters.reduce((n, c) => n + c.stories.length, 0);
  const photoHtml = (media: MediaAsset) => {
    const src = images[media.id];
    if (!src || !/^data:image\/(png|jpeg|webp|gif);base64,/i.test(src))
      return "";
    const metadata = [photoDate(media.photo), media.photo?.place]
      .filter(Boolean)
      .join(" · ");
    const names = media.photo?.people
      .filter((t) => options.personIds.includes(t.personId))
      .map((t) => archive.people.find((p) => p.id === t.personId))
      .filter((p): p is Person => Boolean(p))
      .map(displayName)
      .join(", ");
    return `<figure class="book-photo"><img src="${escape(src)}" alt="${escape(media.title)}"><figcaption>${escape([metadata, names].filter(Boolean).join(" — "))}</figcaption></figure>`;
  };
  const highlightHtml = ({
    story,
    favourite,
  }: {
    story: Story;
    favourite: FavouriteMoment;
  }) => {
    const audio = images[`clip:${favourite.id}`];
    return `<aside class="book-highlight"><span class="book-story-meta">Favourite moment · ${escape(story.title)}</span>${favourite.quote ? `<blockquote>${escape(favourite.quote)}</blockquote>` : ""}${favourite.note ? `<p>${escape(favourite.note)}</p>` : ""}${favourite.mediaId && favourite.start !== undefined && favourite.end !== undefined ? `<p class="book-story-meta">Audio highlight · ${speechTime(favourite.start)}–${speechTime(favourite.end)}</p>${audio && /^data:audio\/wav;base64,[a-zA-Z0-9+/=]+$/.test(audio) ? `<audio controls preload="none" src="${audio}"></audio>` : ""}` : ""}</aside>`;
  };
  const content = chapters
    .map(
      ({ person, stories, events, highlights }) =>
        `<section class="book-chapter"><header class="book-chapter-heading"><h2>${escape(displayName(person))}</h2><div class="book-person-details">${escape([person.relationshipToYou, person.birthDate ? `Born ${person.birthDate.slice(0, 10)}` : "", person.birthPlace, !person.isLiving ? (person.deathDate ? `Died ${person.deathDate.slice(0, 10)}` : "In memory") : ""].filter(Boolean).join(" · "))}</div></header>${person.biography ? `<p class="book-bio">${escape(person.biography)}</p>` : ""}${stories.map((story) => `<article class="book-story"><h3>${escape(story.title)}</h3><div class="book-story-meta">${escape([story.interview?.topic, story.narratorName ? `Told by ${story.narratorName}` : "", `Saved ${story.capturedAt.slice(0, 10)}`].filter(Boolean).join(" · "))}</div><div class="book-narrative">${escape(story.narrative)}</div>${options.includePhotos ? bookPhotos(archive, story).map(photoHtml).join("") : ""}</article>`).join("")}${highlights.length ? `<section class="book-highlights"><h3>Favourite moments</h3>${highlights.map(highlightHtml).join("")}</section>` : ""}${events.length ? `<section class="book-events"><h3>Milestones</h3>${events.map((e) => `<div><time>${escape(e.date?.slice(0, 10) || "Undated")}</time><span>${escape(e.description)}${e.place ? ` · ${escape(e.place)}` : ""}</span></div>`).join("")}</section>` : ""}</section>`,
    )
    .join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(options.title || "Our family stories")}</title><style>${BOOK_CSS}</style></head><body><main class="book-print"><section class="book-cover"><span class="book-kicker">A family archive</span><h1>${escape(options.title || "Our family stories")}</h1><p>${escape(options.subtitle)}</p><span class="book-counts">${chapters.length} people · ${count} memories</span></section>${content}<footer class="book-endnote">A copy of the stories selected from your family archive. Original recordings remain in the archive.</footer></main></body></html>`;
}
