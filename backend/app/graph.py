from __future__ import annotations

from .schemas import FamilyArchive, GraphEdge, GraphNode, GraphResponse, Person


def person_name(person: Person) -> str:
    return person.preferredName.strip() if person.preferredName else f"{person.givenName} {person.familyName}".strip()


def compute_generation_depth(
    person: Person, people_by_id: dict[str, Person], visiting: set[str] | None = None
) -> int:
    visiting = visiting or set()
    if not person.parentIds or person.id in visiting:
        return 0

    visiting = set(visiting)
    visiting.add(person.id)
    parent_depths = [
        compute_generation_depth(people_by_id[parent_id], people_by_id, visiting)
        for parent_id in person.parentIds
        if parent_id in people_by_id
    ]
    return max(parent_depths) + 1 if parent_depths else 0


def unique_edges(edges: list[GraphEdge]) -> list[GraphEdge]:
    seen: set[str] = set()
    result: list[GraphEdge] = []
    for edge in edges:
        if edge.id in seen:
            continue
        seen.add(edge.id)
        result.append(edge)
    return result


def synthesize_graph(archive: FamilyArchive) -> GraphResponse:
    people_by_id = {person.id: person for person in archive.people}

    nodes = [
        GraphNode(
            id=person.id,
            label=person_name(person),
            relationshipToYou=person.relationshipToYou,
            generationDepth=compute_generation_depth(person, people_by_id),
            storyCount=len(person.storyIds),
            isLiving=person.isLiving,
        )
        for person in archive.people
    ]

    edges: list[GraphEdge] = []
    for person in archive.people:
        for parent_id in person.parentIds:
            edges.append(
                GraphEdge(
                    id=f"parent-{parent_id}-{person.id}",
                    source=parent_id,
                    target=person.id,
                    type="parent",
                )
            )
        for spouse_id in person.spouseIds:
            edge_id = "-".join(sorted([person.id, spouse_id]))
            edges.append(
                GraphEdge(
                    id=f"spouse-{edge_id}",
                    source=person.id,
                    target=spouse_id,
                    type="spouse",
                )
            )
        for child_id in person.childIds:
            edges.append(
                GraphEdge(
                    id=f"child-{person.id}-{child_id}",
                    source=person.id,
                    target=child_id,
                    type="child",
                )
            )

    nodes.sort(key=lambda node: (node.generationDepth, node.label))
    return GraphResponse(nodes=nodes, edges=unique_edges(edges))
