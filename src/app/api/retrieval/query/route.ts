import { NextResponse } from "next/server";

import { readArchive } from "@/lib/archive-storage";
import { postToBackend } from "@/lib/backend-client";
import { queryArchiveMemories } from "@/lib/retrieval";
import { RetrievalResponse } from "@/lib/retrieval-types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      question?: string;
      focusPersonId?: string;
    };

    const question = body.question?.trim();
    if (!question) {
      return NextResponse.json({ error: "question is required." }, { status: 400 });
    }

    const { archive } = await readArchive();
    const backendResult = await postToBackend<RetrievalResponse>("/retrieval/query", {
      archive,
      question,
      focusPersonId: body.focusPersonId?.trim() || undefined,
    });

    if (backendResult) {
      return NextResponse.json(backendResult, { status: 200 });
    }

    const result = queryArchiveMemories(archive, question, body.focusPersonId?.trim() || undefined);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to query archive memories.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
