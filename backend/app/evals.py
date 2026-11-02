from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .advisor import answer_archive_question
from .schemas import AdvisorResponse, FamilyArchive

ROOT = Path(__file__).resolve().parents[1]
FIXTURE_ARCHIVE = ROOT / "evals" / "fixtures" / "sample_archive.json"
CASES_FILE = ROOT / "evals" / "advisor_cases.json"


async def evaluate_case(archive: FamilyArchive, case: dict[str, Any]) -> dict[str, Any]:
    response: AdvisorResponse = await answer_archive_question(
        archive,
        case["question"],
        case.get("focusPersonId"),
    )

    passes: list[tuple[str, bool]] = []
    expect_modes = set(case.get("expectModeIn", []))
    if expect_modes:
        passes.append(("mode", response.mode in expect_modes))

    min_citations = case.get("minCitations")
    if min_citations is not None:
        passes.append(("minCitations", len(response.citations) >= int(min_citations)))

    must_include_terms = set(case.get("mustIncludeTerms", []))
    if must_include_terms:
        passes.append(
            (
                "mustIncludeTerms",
                must_include_terms.issubset(set(response.retrievalTerms)),
            )
        )

    must_include_guardrails = set(case.get("mustIncludeGuardrails", []))
    if must_include_guardrails:
        passes.append(
            (
                "mustIncludeGuardrails",
                must_include_guardrails.issubset(set(response.guardrails)),
            )
        )

    return {
        "name": case["name"],
        "passed": all(check for _, check in passes),
        "checks": [{"name": name, "passed": check} for name, check in passes],
        "mode": response.mode,
        "confidence": response.confidence,
        "citations": len(response.citations),
        "guardrails": response.guardrails,
        "retrievalTerms": response.retrievalTerms,
    }


async def run_advisor_eval_suite(
    archive: FamilyArchive | None = None,
    cases: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    active_archive = (
        archive if archive is not None else FamilyArchive.model_validate_json(FIXTURE_ARCHIVE.read_text())
    )
    active_cases = cases if cases is not None else json.loads(CASES_FILE.read_text())
    results = [await evaluate_case(active_archive, case) for case in active_cases]

    passed = sum(1 for result in results if result["passed"])
    total = len(results)

    return {
        "passed": passed,
        "total": total,
        "results": results,
        "runner": "fastapi-local",
        "fixture": str(FIXTURE_ARCHIVE.name),
        "ranAt": datetime.now(timezone.utc).isoformat(),
    }
