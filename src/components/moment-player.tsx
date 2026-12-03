import { tr } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { FamilyArchive, MediaAsset } from "@/lib/archive-types";
import { mediaUrl } from "@/lib/local-store";
import { findTranscriptMatches } from "@/lib/timed-text";
import { speechTime } from "@/lib/audio";
import { QuickFavourite } from "./quick-favourite";
export function MomentPlayer({
  media,
  start,
  end = null,
  requestId = 0,
}: {
  media: MediaAsset;
  start: number;
  end?: number | null;
  requestId?: number;
}) {
  const player = useRef<HTMLMediaElement | null>(null);
  const [message, setMessage] = useState("");
  const pending = useRef(true);
  function seek() {
    const element = player.current;
    if (!element || !pending.current) return;
    pending.current = false;
    try {
      if (Number.isFinite(element.duration) && start >= element.duration) {
        setMessage("This timestamp is beyond the recording.");
        return;
      }
      element.currentTime = Number.isFinite(element.duration)
        ? Math.min(start, Math.max(0, element.duration - 0.05))
        : start;
      void element
        .play()
        .catch(() => setMessage("Press play to listen from this moment."));
    } catch {
      setMessage(
        "This browser could not seek the recording. Try another audio format.",
      );
    }
  }
  useEffect(() => {
    setMessage("");
    pending.current = true;
    if ((player.current?.readyState || 0) >= 1) seek();
  }, [media.id, start, end, requestId]);
  useEffect(
    () => () => {
      player.current?.pause();
    },
    [],
  );
  const props = {
    controls: true,
    preload: "metadata",
    src: mediaUrl(media.url),
    onLoadedMetadata: seek,
    onPlay: () => {
      const element = player.current;
      document
        .querySelectorAll<HTMLMediaElement>("audio,video")
        .forEach((other) => {
          if (other !== element) other.pause();
        });
      if (
        element &&
        (element.currentTime < start ||
          (end !== null && element.currentTime >= end))
      )
        element.currentTime = start;
    },
    onTimeUpdate: () => {
      const element = player.current;
      if (element && end !== null && element.currentTime >= end)
        element.pause();
    },
    onError: () =>
      setMessage("This recording cannot be played in this browser."),
    "aria-label": `Recording: ${media.title}`,
  };
  return (
    <div className="moment-player">
      {media.type === "video" ? (
        <video
          {...props}
          ref={(element) => {
            player.current = element;
          }}
        />
      ) : (
        <audio
          {...props}
          ref={(element) => {
            player.current = element;
          }}
        />
      )}
      <p className="tiny-muted">
        {tr("Playing from")} <bdi>{speechTime(start)}</bdi>
        {end !== null && (
          <>
            {" "}
            {tr("to")} <bdi>{speechTime(end)}</bdi>
          </>
        )}
      </p>
      {message && (
        <p role="status" className="tiny-muted">
          {tr(message)}
        </p>
      )}
    </div>
  );
}
export function TranscriptMatches({
  archive,
  storyId,
  query,
}: {
  archive: FamilyArchive;
  storyId: string;
  query: string;
}) {
  const matches = findTranscriptMatches(archive, storyId, query);
  const [selected, setSelected] = useState<{
    index: number;
    requestId: number;
  }>();
  if (!matches.length) return null;
  const current = selected ? matches[selected.index] : undefined;
  return (
    <section
      className="timed-search-matches"
      aria-label={tr("Matching moments in recordings")}
    >
      <p className="tiny-muted">{tr("Hear the matching moment")}</p>
      {matches.map(({ media, segment }, index) => (
        <button
          className="timed-match"
          key={`${media.id}:${segment.id}`}
          onClick={() =>
            setSelected({ index, requestId: (selected?.requestId || 0) + 1 })
          }
        >
          <Play size={16} />
          <bdi>{speechTime(segment.start)}</bdi>
          <span>{segment.text}</span>
        </button>
      ))}
      {current && (
        <MomentPlayer
          key={current.media.id}
          media={current.media}
          start={current.segment.start}
          end={current.segment.end}
          requestId={selected?.requestId}
        />
      )}
    </section>
  );
}
export function SavedTranscript({
  media,
  storyId,
}: {
  media: MediaAsset;
  storyId: string;
}) {
  const [selected, setSelected] = useState<{
    index: number;
    requestId: number;
  }>();
  const segments = media.transcript?.segments || [];
  if (!segments.length) return null;
  const segment = selected ? segments[selected.index] : undefined;
  return (
    <details className="saved-transcript">
      <summary>{tr("Transcript with playback times")}</summary>
      {segments.map((segment, index) => (
        <div key={segment.id}>
          <button
            className="timed-match"
            onClick={() =>
              setSelected({ index, requestId: (selected?.requestId || 0) + 1 })
            }
          >
            <Play size={16} />
            <bdi>{speechTime(segment.start)}</bdi>
            <span>{segment.text}</span>
          </button>
          <QuickFavourite
            storyId={storyId}
            mediaId={media.id}
            quote={segment.text}
            start={segment.start}
            end={segment.end}
          />
        </div>
      ))}
      {segment && (
        <MomentPlayer
          media={media}
          start={segment.start}
          end={segment.end}
          requestId={selected?.requestId}
        />
      )}
    </details>
  );
}
