"use client";

import { FormEvent, useMemo, useState } from "react";
import { Person } from "@/lib/archive-types";
import { TimelineResponse } from "@/lib/timeline-types";

type TimelineLabProps = {
  people: Person[];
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

export function TimelineLab({ people }: TimelineLabProps) {
  const [focusPersonId, setFocusPersonId] = useState(people[0]?.id ?? "");
  const [result, setResult] = useState<TimelineResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const sortedPeople = useMemo(
    () =>
      [...people].sort((a, b) =>
        getPersonLabel(a).toLowerCase().localeCompare(getPersonLabel(b).toLowerCase())
      ),
    [people]
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/timeline", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          focusPersonId: focusPersonId || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as TimelineResponse;
      setResult(data);
      setMessage(
        data.events.length > 0
          ? "Timeline synthesized from archive stories and temporal anchors."
          : "No timeline anchors found yet. Add richer story text to improve extraction."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to synthesize timeline."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 text-[#FFFFFF]">
      <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
          <div>
            <p className="text-xs font-mono text-[#8AB4F8]">Timeline Lab</p>
            <h3 className="font-semibold text-lg text-[#FFFFFF]">Temporal Extraction & Timeline Synthesis</h3>
          </div>
          <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#1A73E8]/20 text-[#8AB4F8] border border-[#8AB4F8]/30">
            Temporal Engine Active
          </span>
        </div>

        <p className="text-xs text-[#BDC1C6]">
          Uses explicit years first, then age phrases like &quot;when I was 10&quot;, then relative anchors like &quot;after marriage&quot;.
        </p>

        <form onSubmit={onSubmit} className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
          <label className="flex flex-col gap-1.5 flex-1">
            <span className="text-xs font-mono text-[#8AB4F8]">Focus Person:</span>
            <select
              value={focusPersonId}
              onChange={(event) => setFocusPersonId(event.target.value)}
              className="google-input text-xs bg-[#202124] text-[#FFFFFF] border-[#3C4043] py-2"
            >
              <option value="">Whole Archive</option>
              {sortedPeople.map((person) => (
                <option key={person.id} value={person.id}>
                  {getPersonLabel(person)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="google-btn-primary text-xs px-6 bg-[#8AB4F8] text-[#202124] font-bold hover:bg-[#AECBFA] disabled:opacity-50 min-h-[40px]"
          >
            {busy ? "Synthesizing..." : "Build Timeline"}
          </button>
        </form>
      </div>

      {message ? (
        <p className="text-xs font-mono text-[#81C995] bg-[#202124] p-3 rounded-xl border border-[#3C4043]">
          {message}
        </p>
      ) : null}

      {result ? (
        <div className="flex flex-col gap-4">
          {result.events.map((event) => (
            <div key={event.id} className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
                <div>
                  <h4 className="font-semibold text-lg text-[#FFFFFF]">{event.title}</h4>
                  <p className="text-xs font-mono text-[#8AB4F8]">
                    {event.personName} | {event.approximateDate}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40">
                  {event.confidence}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#202124] p-2.5 rounded-lg border border-[#3C4043]">
                <span>Normalized: {event.normalizedDate || "No canonical date"}</span>
                <span>Method: {event.normalizationMethod || "unknown"}</span>
              </div>
              <p className="text-sm text-[#BDC1C6] italic bg-[#202124] p-3.5 rounded-xl border border-[#3C4043]">“{event.evidence}”</p>
              <div className="flex items-center justify-between text-xs text-[#BDC1C6] font-mono">
                <span>Location: <strong>{event.place || "Place unknown"}</strong></span>
                <span>Source: {event.sourceStoryTitle}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {event.tags.map((tag) => (
                  <span key={`${event.id}-${tag}`} className="text-[10px] font-mono bg-[#202124] text-[#8AB4F8] px-2.5 py-0.5 rounded border border-[#3C4043]">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
