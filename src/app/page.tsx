import Link from "next/link";

import { MainHeader } from "@/components/main-header";
import { readArchive } from "@/lib/archive-storage";
import { displayStoryExcerpt, displayStoryTitle } from "@/lib/archive-display";

export const dynamic = "force-dynamic";

const prompts = [
  ["Childhood", "What did home feel like when you were growing up?"],
  ["Turning points", "Which decision changed the direction of your life?"],
  ["Traditions", "What should our family never stop doing together?"],
] as const;

const steps = [
  ["01", "Choose a prompt", "Start with a question that feels easy to answer."],
  ["02", "Listen together", "Capture the voice, pauses, laughter, and details around it."],
  ["03", "Keep it close", "Add people, dates, and context so the memory stays discoverable."],
] as const;

export default async function HomePage() {
  const { archive } = await readArchive();
  const latestStory = [...archive.stories].sort((a, b) => b.capturedAt.localeCompare(a.capturedAt))[0];
  const latestPerson = latestStory ? archive.people.find((person) => person.id === latestStory.personId) : undefined;
  const latestStoryTitle = latestStory ? displayStoryTitle(latestStory.title, latestStory.narrative) : "Your first family story";
  const latestStoryExcerpt = latestStory ? displayStoryExcerpt(latestStory.narrative, 150) : "Capture a voice, a photograph, a document, or a story to begin.";
  const latestPersonName = latestPerson ? latestPerson.preferredName || `${latestPerson.givenName} ${latestPerson.familyName}` : "Waiting for your first person";

  return (
    <div className="min-h-screen bg-white text-[#111827]">
      <MainHeader />
      <main>
        <section className="ky-meta-hero"><div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:px-10 md:py-28 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl"><p className="mb-6 text-sm font-semibold tracking-tight text-[#1877f2]">A private place for family stories</p><h1 className="text-5xl font-bold leading-[1.02] tracking-[-0.055em] text-[#111827] md:text-7xl">Know the people who made you.</h1><p className="mt-7 max-w-xl text-xl leading-relaxed text-[#4b5563] md:text-2xl">Ask better questions. Keep their voices. Build something your family can return to.</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/archive" className="ky-meta-button ky-meta-button-primary">Open your archive</Link><Link href="/archive/capture" className="ky-meta-button ky-meta-button-light">Record a memory</Link></div><p className="mt-5 text-sm text-[#6b7280]">Private by default · Exportable anytime · Stored on your device</p></div>
          <div className="ky-memory-collage" aria-label="Latest archive memory"><div className="ky-collage-photo ky-collage-photo-main"><span>{archive.people.length} people · {archive.stories.length} memories</span></div><div className="ky-collage-note"><span className="ky-note-mark">“</span><p>{latestStoryExcerpt}</p><small>— {latestPersonName}</small></div><div className="ky-collage-photo ky-collage-photo-small"><span>{latestStoryTitle}</span></div></div>
        </div></section>

        <section id="questions" className="scroll-mt-24 border-y border-[#e5e7eb] bg-[#f7f9fc] px-6 py-20 md:px-10 md:py-24"><div className="mx-auto max-w-7xl"><p className="text-sm font-semibold text-[#1877f2]">Made for the moments between the big ones</p><h2 className="mt-3 max-w-3xl text-4xl font-bold tracking-[-0.04em] md:text-5xl">Start with a question. Leave with a story.</h2><div className="mt-12 grid gap-4 md:grid-cols-3">{prompts.map(([label, question], index) => <article key={question} className="rounded-2xl bg-white p-7 shadow-[0_8px_30px_rgba(15,23,42,.06)]"><span className="text-sm font-semibold text-[#1877f2]">0{index + 1} · {label}</span><p className="mt-7 text-2xl font-semibold leading-tight tracking-[-0.025em]">“{question}”</p><Link href={`/archive/capture?prompt=${encodeURIComponent(question)}`} className="mt-8 inline-flex text-sm font-semibold text-[#1877f2]">Use this prompt <span className="ml-2">→</span></Link></article>)}</div></div></section>

        <section id="privacy" className="scroll-mt-24 px-6 py-20 md:px-10 md:py-28"><div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-3"><div><p className="text-sm font-semibold text-[#1877f2]">One home for it all</p><h2 className="mt-3 text-4xl font-bold tracking-[-0.04em]">Keep the whole family close.</h2></div><div className="grid gap-4 sm:grid-cols-3 md:col-span-2"><div className="ky-meta-feature"><div className="ky-feature-icon">○</div><h3>Capture voices</h3><p>Record in the room or bring in old audio, photos, and notes.</p></div><div className="ky-meta-feature"><div className="ky-feature-icon">⌕</div><h3>Find memories</h3><p>Search naturally across the stories, dates, and people you preserve.</p></div><div className="ky-meta-feature"><div className="ky-feature-icon">↗</div><h3>Share safely</h3><p>Keep everything private, then choose what your family can see.</p></div></div></div></section>

        <section id="how-it-works" className="scroll-mt-24 border-y border-[#e5e7eb] bg-white px-6 py-20 md:px-10 md:py-24"><div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><p className="text-sm font-semibold text-[#1877f2]">A simple rhythm</p><h2 className="mt-3 max-w-md text-4xl font-bold tracking-[-0.04em]">The best stories unfold naturally.</h2><p className="mt-5 max-w-md text-lg leading-relaxed text-[#4b5563]">Give a parent one thoughtful prompt. Let the conversation wander. Save the parts you never want to forget.</p></div><div className="grid gap-3">{steps.map(([number, title, body]) => <div key={number} className="flex gap-5 rounded-2xl border border-[#e5e7eb] bg-[#f7f9fc] p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaf2ff] text-sm font-bold text-[#1877f2]">{number}</span><div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#4b5563]">{body}</p></div></div>)}</div></div></section>

        <section className="px-6 py-20 md:px-10 md:py-28"><div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#eaf2ff] p-8 md:p-12"><div className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center"><div><p className="text-sm font-semibold text-[#145dcc]">Your archive, as it is today</p><h2 className="mt-3 max-w-lg text-4xl font-bold tracking-[-0.04em]">A family archive that grows with you.</h2><p className="mt-5 max-w-lg text-lg leading-relaxed text-[#4b5563]">Every count below comes from the archive stored on this device. Add a person or preserve a memory to see it change.</p><Link href="/archive" className="ky-meta-button ky-meta-button-primary mt-8">Open the family archive</Link></div><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-3xl">{archive.people.length}</span><p className="mt-8 text-sm font-semibold">people connected</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-3xl">{archive.stories.length}</span><p className="mt-8 text-sm font-semibold">moments saved</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-3xl">{archive.tags.length}</span><p className="mt-8 text-sm font-semibold">topics discovered</p></div></div></div></div></section>
      </main>
    </div>
  );
}
