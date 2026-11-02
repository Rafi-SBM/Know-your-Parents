import type { MediaAsset, Person } from "@/lib/archive-types";
import { mediaUrl } from "@/lib/local-store";
import { photoDate } from "@/lib/photos";
import Link from "@/lib/navigation";
export function PhotoImage({
  media,
  people,
}: {
  media: MediaAsset;
  people: Person[];
}) {
  return (
    <figure className="photo-figure">
      <div className="photo-stage">
        <img src={mediaUrl(media.url)} alt={media.title} />
        {media.photo?.people.map((tag, index) => {
          const p = people.find((p) => p.id === tag.personId);
          return p ? (
            <Link
              key={tag.personId}
              className="photo-pin"
              style={{ left: `${tag.x * 100}%`, top: `${tag.y * 100}%` }}
              href={`/archive/tree?personId=${p.id}`}
              aria-label={`View ${p.givenName} ${p.familyName} in family tree`}
              title={`${p.givenName} ${p.familyName}`}
            >
              {index + 1}
            </Link>
          ) : null;
        })}
      </div>
      {media.photo && (
        <figcaption>
          <span>
            {[photoDate(media.photo), media.photo.place]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <div className="tag-list">
            {media.photo.people.map((t, i) => {
              const p = people.find((p) => p.id === t.personId);
              return p ? (
                <Link
                  key={p.id}
                  href={`/archive/tree?personId=${p.id}`}
                  className="tag"
                >
                  {i + 1}. {p.givenName} {p.familyName}
                </Link>
              ) : null;
            })}
          </div>
        </figcaption>
      )}
    </figure>
  );
}
