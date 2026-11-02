"use client";

import { FormEvent, useState } from "react";
import { FamilyArchive, Person } from "@/lib/archive-types";

export function AddPersonForm({ archive }: { archive: FamilyArchive }) {
  const [open, setOpen] = useState(archive.people.length === 0);
  const [givenName, setGivenName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage("");
    const person: Person = { id: `person-${crypto.randomUUID()}`, givenName: givenName.trim(), familyName: familyName.trim(), relationshipToYou: relationship.trim() || undefined, isLiving: true, consentToShare: true, parentIds: [], spouseIds: [], childIds: [], storyIds: [], eventIds: [] };
    try {
      const response = await fetch("/api/archive", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...archive, people: [...archive.people, person] }) });
      if (!response.ok) throw new Error("Could not save this family member.");
      setMessage("Saved. Refreshing your family archive…");
      window.location.reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save this family member."); setSaving(false); }
  }

  return <section className="rounded-2xl border border-[#e5e7eb] bg-[#f7f9fc] p-5">
    <button type="button" onClick={() => setOpen(!open)} className="text-sm font-semibold text-[#1877f2]">{open ? "Close" : "+ Add a family member"}</button>
    {open && <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-3"><input required value={givenName} onChange={(e) => setGivenName(e.target.value)} placeholder="First name" className="ky-input" /><input required value={familyName} onChange={(e) => setFamilyName(e.target.value)} placeholder="Last name" className="ky-input" /><input value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder="Relationship" className="ky-input" /><button disabled={saving} className="ky-meta-button ky-meta-button-primary sm:col-span-3">{saving ? "Saving…" : "Save person"}</button></form>}
    {message && <p className="mt-3 text-sm text-[#1877f2]" aria-live="polite">{message}</p>}
  </section>;
}
