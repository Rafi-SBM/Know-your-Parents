"use client";

import { FormEvent, useMemo, useState } from "react";

import { Person } from "@/lib/archive-types";
import { AdvisorMessage, AdvisorResponse } from "@/lib/advisor-types";

type AdvisorLabProps = {
  people: Person[];
};

type Draft = {
  question: string;
  focusPersonId: string;
};

type AdvisorTurn = {
  id: string;
  question: string;
  response: AdvisorResponse;
};

function getPersonLabel(person: Person): string {
  return person.preferredName?.trim() || `${person.givenName} ${person.familyName}`.trim();
}

function createTurnId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string; details?: string };
    return [data.error, data.details].filter(Boolean).join(" ");
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export function AdvisorLab({ people }: AdvisorLabProps) {
  const [draft, setDraft] = useState<Draft>({
    question: "",
    focusPersonId: people[0]?.id ?? "",
  });
  const [messages, setMessages] = useState<AdvisorMessage[]>([]);
  const [turns, setTurns] = useState<AdvisorTurn[]>([]);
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
      setMessage("Ask a grounded family question first.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const history = [...messages, { role: "user", content: draft.question.trim() } satisfies AdvisorMessage];
      const response = await fetch("/api/advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: draft.question,
          focusPersonId: draft.focusPersonId || undefined,
          history,
        }),
      });

      if (!response.ok) {
        throw new Error(await parseError(response));
      }

      const data = (await response.json()) as AdvisorResponse;
      setMessages([
        ...history,
        {
          role: "assistant",
          content: data.answer,
        },
      ]);
      setTurns((current) => [
        {
          id: createTurnId(),
          question: draft.question.trim(),
          response: data,
        },
        ...current,
      ]);
      setDraft((current) => ({ ...current, question: "" }));
      setMessage(
        data.mode === "refusal"
          ? "The advisor refused or narrowed the answer based on safety and evidence rules."
          : "The advisor answered using grounded archive evidence."
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to generate advisor response."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ky-card ky-advisor-card">
      <div className="ky-list-head">
        <div>
          <p className="ky-kicker">Advisor lab</p>
          <h3>Ask a family question and force the answer to stay grounded.</h3>
        </div>
        <span className="ky-data-pill">Guardrails active</span>
      </div>

      <p className="ky-ingest-intro">
        This advisor now runs as an explicit loop: reflect on the question,
        retrieve evidence, draft an answer, run guardrails, and then finalize.
        It now keeps multi-turn memory, visible traces, and recruiter-friendly
        evidence cards instead of acting like a one-shot demo.
      </p>

      <form className="ky-ingest-form" onSubmit={onSubmit}>
        <label>
          Question
          <textarea
            value={draft.question}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                question: event.target.value,
              }))
            }
            placeholder="What values did my mother repeat during hard times?"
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
            <p className="ky-kicker">Guardrails</p>
            <p>
              Refuses unsupported claims and high-risk advice domains. Uses local
              deterministic synthesis by default and Ollama when available.
            </p>
          </div>
        </div>

        <div className="ky-actions">
          <button type="submit" disabled={busy}>
            {busy ? "Generating answer..." : "Ask advisor"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setTurns([]);
              setMessage("Conversation cleared. Start a new grounded thread.");
            }}
            disabled={busy && turns.length === 0}
          >
            Clear thread
          </button>
        </div>
      </form>

      {message ? (
        <p className="ky-message" aria-live="polite">
          {message}
        </p>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
              <div>
                <p className="text-xs font-mono text-[#8AB4F8]">Thread Memory</p>
                <h3 className="font-semibold text-base text-[#FFFFFF]">{messages.length > 0 ? `${messages.length} messages retained` : "Conversation starts empty"}</h3>
              </div>
              <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-[#1A73E8]/20 text-[#8AB4F8] border border-[#8AB4F8]/30">
                {turns.length > 0 ? `${turns.length} traced turns` : "No turns yet"}
              </span>
            </div>

            {messages.length > 0 ? (
              <div className="flex flex-col gap-3">
                {messages.map((entry, index) => (
                  <article
                    key={`${entry.role}-${index}-${entry.content.slice(0, 24)}`}
                    className={`p-4 rounded-xl text-sm leading-relaxed border ${
                      entry.role === "assistant"
                        ? "bg-[#202124] text-[#FFFFFF] border-[#3C4043]"
                        : "bg-[#1A73E8]/20 text-[#8AB4F8] border-[#8AB4F8]/30"
                    }`}
                  >
                    <p className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1 text-[#8AB4F8]">{entry.role}</p>
                    <p>{entry.content}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#BDC1C6] italic p-4 bg-[#202124] rounded-xl border border-[#3C4043]">
                Ask about values, family migrations, sacrifices, rituals, or life lessons. The next answers will accumulate thread memory and re-use it.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          {turns.length > 0 ? (
            <>
              <article className="p-6 rounded-2xl bg-[#292A2D] border border-[#3C4043] flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-[#3C4043] pb-3">
                  <div>
                    <p className="text-xs font-mono text-[#8AB4F8]">Latest Answer</p>
                    <h4 className="font-semibold text-sm text-[#FFFFFF]">
                      {turns[0].response.focusPersonName || "Archive-wide Grounded Answer"}
                    </h4>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#81C995]/20 text-[#81C995] border border-[#81C995]/40">
                    {turns[0].response.mode} | {turns[0].response.confidence}
                  </span>
                </div>
                <p className="text-xs text-[#BDC1C6] font-mono">{turns[0].response.retrievalStrategy || "grounded advisor"}</p>
                <p className="text-sm text-[#FFFFFF] bg-[#202124] p-3.5 rounded-xl border border-[#3C4043] italic">{turns[0].response.answer}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {turns[0].response.retrievalTerms.map((term) => (
                    <span key={term} className="text-[10px] font-mono bg-[#202124] text-[#8AB4F8] px-2.5 py-1 rounded-full border border-[#3C4043]">
                      {term}
                    </span>
                  ))}
                  {turns[0].response.guardrails.map((guardrail) => (
                    <span key={guardrail} className="ky-data-pill">
                      guard:{guardrail}
                    </span>
                  ))}
                </div>
              </article>

              <div className="ky-story-list">
                {(turns[0].response.stages ?? []).map((stage) => (
                  <article key={`${stage.stage}-${stage.summary}`} className="ky-story-card">
                    <div className="ky-list-top">
                      <div>
                        <h4>{stage.stage}</h4>
                        <p>{stage.status}</p>
                      </div>
                    </div>
                    <p>{stage.summary}</p>
                  </article>
                ))}
                {turns[0].response.citations.map((citation) => (
                  <article key={citation.storyId} className="ky-story-card">
                    <div className="ky-list-top">
                      <div>
                        <h4>{citation.title}</h4>
                        <p>{citation.personName}</p>
                      </div>
                      <span className="ky-data-pill">Score {citation.score}</span>
                    </div>
                    <p>{citation.excerpt}</p>
                  </article>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
