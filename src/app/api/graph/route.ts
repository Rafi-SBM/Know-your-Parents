import { NextResponse } from "next/server";

import { readArchive } from "@/lib/archive-storage";
import { postToBackend } from "@/lib/backend-client";
import { synthesizeGraph } from "@/lib/graph";
import { GraphResponse } from "@/lib/graph-types";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { archive } = await readArchive();

    const backendResult = await postToBackend<GraphResponse>("/graph/synthesize", {
      archive,
    });

    if (backendResult) {
      return NextResponse.json(backendResult, { status: 200 });
    }

    return NextResponse.json(synthesizeGraph(archive), { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to synthesize family graph.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
