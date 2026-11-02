"use client";

import { FormEvent, useMemo, useState } from "react";

import { Person } from "@/lib/archive-types";
import { RetrievalResponse } from "@/lib/retrieval-types";

type RetrievalLabProps = {
  people: Person[];
};

type Draft = {
  question: string;
  focusPersonId: string;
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

export function RetrievalLab({ people }: RetrievalLabProps) {
  const [draft, setDraft] = useState<Draft>({
    question: "",
    focusPersonId: people[0]?.id ?? "",
  });
  const [result, setResult] = useState<RetrievalResponse | null>(null);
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

    if (!draft.question.trim()) {
      setMessage("Ask a memory question first.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/retrieval/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: draft.question,
          focusPersonId: draft.focusPersonId || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as RetrievalResponse;
      setResult(data);
      setMessage(
        data.matches.length > 0
          ? "Retrieval results are ranked below with match reasoning."
          : "No ranked memories yet. Add more stories or rephrase the question."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to run retrieval query."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ky-card ky-retrieval-card">
      <div className="ky-list-head">
        <div>
          <p className="ky-kicker">Retrieval lab</p>
          <h3>Inspect how a memory engine could answer family questions.</h3>
        </div>
        <span className="ky-data-pill">Graph-aware ranking</span>
      </div>

      <p className="ky-ingest-intro">
        This is now a hybrid retrieval surface. It combines local embeddings,
        lexical overlap, and graph expansion through family relationships so the
        ranking can move beyond plain keyword matching.
      </p>

      <form className="ky-ingest-form" onSubmit={onSubmit}>
        <label>
          Memory question
          <textarea
            value={draft.question}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                question: event.target.value,
              }))
            }
            placeholder="What sacrifices did my grandfather make after marriage?"
          />
        </label>

        <div className="ky-row">
          <label>
            Focus person
            <select
              value={draft.focusPersonId}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  focusPersonId: event.target.value,
                }))
              }
            >
              <option value="">No focus person</option>
              {sortedPeople.map((person) => (
                <option key={person.id} value={person.id}>
                  {getPersonLabel(person)}
                </option>
              ))}
            </select>
          </label>

          <div className="ky-query-note">
            <p className="ky-kicker">How ranking works</p>
            <p>
              Scores combine vector similarity, lexical overlap, and one-hop or
              two-hop family relationship expansion.
            </p>
          </div>
        </div>

        <div className="ky-actions">
          <button type="submit" disabled={busy}>
            {busy ? "Searching..." : "Run retrieval query"}
          </button>
        </div>
      </form>

      {message ? (
        <p className="ky-message" aria-live="polite">
          {message}
        </p>
      ) : null}

      {result ? (
        <div className="flex flex-col gap-6 pt-4">
          <article className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
              <div>
                <p className="text-xs font-mono text-[#8AB4F8]">Strategy Summary</p>
                <h4 className="font-semibold text-[#FFFFFF]">
                  {result.strategy} ({result.matches.length} candidate matches)
                </h4>
              </div>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40">
                {result.focusPersonName || "Archive-wide Query"}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {result.queryTerms.length > 0 ? (
                result.queryTerms.map((term) => (
                  <span key={term} className="text-xs font-mono bg-[#202124] text-[#8AB4F8] px-2.5 py-0.5 rounded border border-[#3C4043]">
                    {term}
                  </span>
                ))
              ) : (
                <span className="text-xs font-mono text-[#BDC1C6]">No strong terms extracted</span>
              )}
              {(result.expandedPersonIds ?? []).map((personId) => (
                <span key={personId} className="text-xs font-mono bg-[#202124] text-[#81C995] px-2.5 py-0.5 rounded border border-[#3C4043]">
                  graph:{personId}
                </span>
              ))}
            </div>
          </article>

          <div className="flex flex-col gap-4">
            {result.matches.map((match) => (
              <article key={match.storyId} className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
                  <div>
                    <h4 className="font-semibold text-lg text-[#FFFFFF]">{match.title}</h4>
                    <p className="text-xs text-[#8AB4F8] font-mono">{match.personName}</p>
                  </div>
                  <span className="text-xs font-mono font-bold bg-[#81C995]/20 text-[#81C995] px-3 py-1 rounded-full border border-[#81C995]/40">
                    Total Score: {match.score}
                  </span>
                </div>
                <p className="text-sm text-[#BDC1C6] italic bg-[#202124] p-3.5 rounded-xl border border-[#3C4043]">“{match.excerpt}”</p>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono bg-[#202124] p-2.5 rounded-lg border border-[#3C4043]">
                  <span>Lexical: {match.lexicalScore ?? 0}</span>
                  <span>Vector: {match.vectorScore ?? 0}</span>
                  <span>Graph: +{match.graphBoost ?? 0}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {match.matchedTerms.map((term) => (
                    <span key={`${match.storyId}-${term}`} className="text-[10px] font-mono bg-[#202124] text-[#8AB4F8] px-2 py-0.5 rounded border border-[#3C4043]">
                      {term}
                    </span>
                  ))}
                  {match.matchedTags.map((tag) => (
                    <span key={`${match.storyId}-${tag}`} className="text-[10px] font-mono bg-[#202124] text-[#81C995] px-2 py-0.5 rounded border border-[#3C4043]">
                      tag:{tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-col gap-1 text-xs text-[#8AB4F8] font-mono pt-1">
                  {match.reasons.map((reason) => (
                    <span key={reason}>• {reason}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
