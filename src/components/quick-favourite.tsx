import { tr } from "@/lib/i18n";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import { saveFavourite } from "@/lib/favourites";
import { useRouter } from "@/lib/navigation";
export function QuickFavourite({
  storyId,
  mediaId,
  quote,
  start,
  end,
}: {
  storyId: string;
  mediaId: string;
  quote: string;
  start: number;
  end: number | null;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <div className="quick-favourite">
      <button
        className="text-button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await saveFavourite(storyId, {
              quote: quote.slice(0, 2000).replace(/[\uD800-\uDBFF]$/u, ""),
              ...(end !== null && end > start && end - start <= 180
                ? { mediaId, start, end }
                : {}),
            });
            router.refresh();
            setMessage("Moment saved");
          } catch (e) {
            setMessage(
              e instanceof Error ? e.message : "Could not save this moment.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <Bookmark size={15} />
        {tr("Save moment")}
      </button>
      {message && <span role="status">{tr(message)}</span>}
    </div>
  );
}
