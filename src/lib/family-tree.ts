import type { Person } from "./archive-types";
export interface TreeNode {
  person: Person;
  x: number;
  y: number;
  generation: number;
}
export interface TreeEdge {
  id: string;
  source: string;
  target: string;
  type: "parent" | "spouse";
}
export function layoutFamilyTree(people: Person[]) {
  const ids = new Set(people.map((p) => p.id));
  const parentEdges = new Map<string, TreeEdge>();
  const spouses = new Map<string, TreeEdge>();
  for (const p of people) {
    for (const parent of p.parentIds)
      if (ids.has(parent) && parent !== p.id)
        parentEdges.set(`${parent}:${p.id}`, {
          id: `${parent}:${p.id}`,
          source: parent,
          target: p.id,
          type: "parent",
        });
    for (const child of p.childIds)
      if (ids.has(child) && child !== p.id)
        parentEdges.set(`${p.id}:${child}`, {
          id: `${p.id}:${child}`,
          source: p.id,
          target: child,
          type: "parent",
        });
    for (const spouse of p.spouseIds)
      if (ids.has(spouse) && spouse !== p.id) {
        const pair = [p.id, spouse].sort();
        spouses.set(pair.join(":"), {
          id: pair.join(":"),
          source: pair[0],
          target: pair[1],
          type: "spouse",
        });
      }
  }
  const group = new Map(people.map((p) => [p.id, p.id]));
  const root = (id: string): string => {
    const parent = group.get(id)!;
    if (parent === id) return id;
    const r = root(parent);
    group.set(id, r);
    return r;
  };
  for (const edge of spouses.values())
    group.set(root(edge.target), root(edge.source));
  const groupParents = new Map<string, Set<string>>();
  for (const e of parentEdges.values()) {
    const a = root(e.source),
      b = root(e.target);
    if (a !== b) {
      if (!groupParents.has(b)) groupParents.set(b, new Set());
      groupParents.get(b)!.add(a);
    }
  }
  const depths = new Map<string, number>();
  function depth(id: string, path = new Set<string>()): number {
    if (depths.has(id)) return depths.get(id)!;
    if (path.has(id)) return 0;
    const next = new Set(path).add(id);
    const value = Math.max(
      0,
      ...[...(groupParents.get(id) || [])].map((p) => depth(p, next) + 1),
    );
    depths.set(id, value);
    return value;
  }
  const rows = new Map<number, Person[]>();
  for (const p of people) {
    const level = depth(root(p.id));
    rows.set(level, [...(rows.get(level) || []), p]);
  }
  const width = Math.max(
    600,
    ...[...rows.values()].map((row) => row.length * 172 + 48),
  );
  const height = Math.max(280, (Math.max(0, ...rows.keys()) + 1) * 184 + 48);
  const nodes: TreeNode[] = [];
  for (const [generation, row] of rows) {
    row.sort(
      (a, b) =>
        root(a.id).localeCompare(root(b.id)) ||
        a.givenName.localeCompare(b.givenName),
    );
    row.forEach((person, index) =>
      nodes.push({
        person,
        generation,
        x: (width - row.length * 172) / 2 + index * 172 + 14,
        y: generation * 184 + 32,
      }),
    );
  }
  return {
    nodes,
    edges: [...parentEdges.values(), ...spouses.values()],
    width,
    height,
  };
}
