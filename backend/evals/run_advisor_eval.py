from __future__ import annotations

import asyncio
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.evals import run_advisor_eval_suite


async def main() -> None:
    print(json.dumps(await run_advisor_eval_suite(), indent=2))


if __name__ == "__main__":
    asyncio.run(main())
