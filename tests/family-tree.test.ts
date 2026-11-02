import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutFamilyTree } from "../src/lib/family-tree";
import type { Person } from "../src/lib/archive-types";
const p = (id: string, extra: Partial<Person> = {}): Person => ({
  id,
  givenName: id,
  familyName: "",
  isLiving: true,
  consentToShare: false,
  parentIds: [],
  childIds: [],
  spouseIds: [],
  storyIds: [],
  eventIds: [],
  ...extra,
});
test("family layout keeps spouses together and children on later rows", () => {
  const people = [
    p("mother", { spouseIds: ["father"], childIds: ["child"] }),
    p("father", { spouseIds: ["mother"] }),
    p("child", { parentIds: ["mother", "father"] }),
    p("unconnected"),
  ];
  const result = layoutFamilyTree(people);
  const nodes = new Map(result.nodes.map((n) => [n.person.id, n]));
  assert.equal(nodes.get("mother")?.y, nodes.get("father")?.y);
  assert.ok(nodes.get("child")!.y > nodes.get("mother")!.y);
  assert.equal(result.edges.filter((e) => e.type === "spouse").length, 1);
  assert.equal(result.edges.filter((e) => e.type === "parent").length, 2);
  assert.equal(result.nodes.length, 4);
  assert.equal(new Set(result.nodes.map((n) => `${n.x},${n.y}`)).size, 4);
});
test("empty trees and defensive cyclic input produce finite layouts", () => {
  assert.equal(layoutFamilyTree([]).nodes.length, 0);
  const tree = layoutFamilyTree([
    p("a", { parentIds: ["b"] }),
    p("b", { parentIds: ["a"] }),
  ]);
  assert.ok(Number.isFinite(tree.height));
  assert.ok(
    tree.nodes.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y)),
  );
});
