import { NextResponse } from "next/server";

import { readArchive } from "@/lib/archive-storage";
import { postToBackend } from "@/lib/backend-client";
import { synthesizeTimeline } from "@/lib/timeline";
import { TimelineResponse } from "@/lib/timeline-types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { focusPersonId?: string };
    const { archive } = await readArchive();

    const backendResult = await postToBackend<TimelineResponse>("/timeline/synthesize", {
      archive,
      focusPersonId: body.focusPersonId?.trim() || undefined,
    });

    if (backendResult) {
      return NextResponse.json(backendResult, { status: 200 });
    }

    const result = synthesizeTimeline(archive, body.focusPersonId?.trim() || undefined);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to synthesize timeline.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
