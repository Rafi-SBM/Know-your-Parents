import { tr } from "@/lib/i18n";
import { useMemo, useRef, useState } from "react";
import { Minus, Plus, Users, ArrowRight, CalendarDays } from "lucide-react";
import type { FamilyArchive } from "@/lib/archive-types";
import { storiesForPerson } from "@/lib/photos";
import { useLocation } from "@/lib/navigation";
import { layoutFamilyTree } from "@/lib/family-tree";
import Link from "@/lib/navigation";
const personName = (p: {
  givenName: string;
  familyName: string;
  preferredName?: string;
}) => p.preferredName || `${p.givenName} ${p.familyName}`.trim();
export function FamilyTreeWorkspace({ archive }: { archive: FamilyArchive }) {
  const layout = useMemo(
    () => layoutFamilyTree(archive.people),
    [archive.people],
  );
  const [selected, setSelected] = useState(
    useLocation().searchParams.get("personId") || archive.people[0]?.id || "",
  );
  const [zoom, setZoom] = useState(1);
  const detail = useRef<HTMLElement>(null);
  const person = archive.people.find((p) => p.id === selected);
  const byId = new Map(layout.nodes.map((n) => [n.person.id, n]));
  const stories = storiesForPerson(archive, selected);
  const events = archive.events
    .filter((e) => e.personId === selected)
    .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  if (!archive.people.length)
    return (
      <div className="empty-state">
        <Users size={48} />
        <h2>{tr("Your family tree starts with a person")}</h2>
        <p>
          {tr(
            "Add profiles and connect them as parents, children, or partners. Every person will have a place in the tree.",
          )}
        </p>
        <Link href="/archive/people" className="button primary">
          {tr("Add a person")} <Plus size={17} />
        </Link>
      </div>
    );
  return (
    <div className="tree-workspace">
      <section className="tree-main">
        <div className="tree-toolbar">
          <div className="tree-legend">
            <span>
              <i />
              {tr("Parent / child")}
            </span>
            <span>
              <i className="dashed" />
              {tr("Partner")}
            </span>
          </div>
          <div className="tree-zoom">
            <button
              className="icon-button"
              aria-label={tr("Zoom out")}
              onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
              disabled={zoom <= 0.5}
            >
              <Minus size={18} />
            </button>
            <button
              className="text-button"
              onClick={() => setZoom(1)}
              aria-label={tr("Reset tree zoom")}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              className="icon-button"
              aria-label={tr("Zoom in")}
              onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))}
              disabled={zoom >= 1.6}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
        <div
          className="tree-scroll"
          tabIndex={0}
          role="region"
          aria-label={tr(
            "Interactive family tree; scroll to see all family members",
          )}
        >
          <div
            style={{ width: layout.width * zoom, height: layout.height * zoom }}
          >
            <div
              className="tree-canvas"
              style={{
                width: layout.width,
                height: layout.height,
                transform: `scale(${zoom})`,
              }}
            >
              <svg
                width={layout.width}
                height={layout.height}
                aria-hidden="true"
              >
                {layout.edges.map((e) => {
                  const a = byId.get(e.source)!,
                    b = byId.get(e.target)!;
                  const x1 = a.x + 72,
                    y1 = a.y + (e.type === "parent" ? 112 : 56),
                    x2 = b.x + 72,
                    y2 = b.y + (e.type === "parent" ? 0 : 56);
                  return (
                    <path
                      key={e.type + e.id}
                      d={
                        e.type === "parent"
                          ? `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}`
                          : `M${x1},${y1} L${x2},${y2}`
                      }
                      fill="none"
                      stroke={e.type === "parent" ? "#a8c7fa" : "#9aa0a6"}
                      strokeWidth="2"
                      strokeDasharray={e.type === "spouse" ? "5 5" : undefined}
                    />
                  );
                })}
              </svg>
              {layout.nodes.map((n) => (
                <button
                  key={n.person.id}
                  className={`tree-person ${selected === n.person.id ? "selected" : ""}`}
                  style={{ left: n.x, top: n.y }}
                  aria-pressed={selected === n.person.id}
                  onClick={() => {
                    setSelected(n.person.id);
                    if (window.matchMedia("(max-width:900px)").matches)
                      detail.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                  }}
                >
                  <span className={`small-avatar tone-${n.generation % 4}`}>
                    {n.person.givenName[0]}
                    {n.person.familyName[0]}
                  </span>
                  <strong>{personName(n.person)}</strong>
                  <small>{n.person.relationshipToYou || tr("Family member")}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="tiny-muted tree-help">
          {tr(
            "Select a person to see their stories and milestones. Edit relationships in People.",
          )}
        </p>
      </section>
      {person && (
        <aside ref={detail} className="panel tree-profile">
          <span className="person-avatar tone-0">
            {person.givenName[0]}
            {person.familyName[0]}
          </span>
          <h2>{personName(person)}</h2>
          <p className="muted">
            {person.relationshipToYou || tr("Family member")}
            {!person.isLiving ? tr(" · In memory") : ""}
          </p>
          {person.biography && <p className="person-bio">{person.biography}</p>}
          {person.birthDate && (
            <p className="tiny-muted">
              <CalendarDays size={15} />
              {tr("Born")} {person.birthDate.slice(0, 10)}
              {person.birthPlace ? ` · ${person.birthPlace}` : ""}
            </p>
          )}
          <h3>
            {tr("Memories (")}
            {stories.length})
          </h3>
          {stories.length ? (
            stories.map((s) => (
              <Link
                className="profile-story"
                key={s.id}
                href={`/archive/memories?storyId=${s.id}`}
              >
                <span>{s.title}</span>
                <ArrowRight size={16} />
              </Link>
            ))
          ) : (
            <p className="tiny-muted">{tr("No memories added yet.")}</p>
          )}
          <h3>
            {tr("Milestones (")}
            {events.length})
          </h3>
          {events.length ? (
            events.map((e) => (
              <div className="profile-event" key={e.id}>
                <span>{e.date?.slice(0, 10) || tr("Undated")}</span>
                <p>{e.description}</p>
                {e.place && <small>{e.place}</small>}
              </div>
            ))
          ) : (
            <p className="tiny-muted">{tr("No milestones added yet.")}</p>
          )}
          <Link
            className="button secondary"
            href={`/archive/capture?personId=${person.id}`}
          >
            {tr("Add a memory")} <Plus size={16} />
          </Link>
        </aside>
      )}
    </div>
  );
}
