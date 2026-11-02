import { NextResponse } from "next/server";

import { answerArchiveQuestion } from "@/lib/advisor";
import { AdvisorResponse } from "@/lib/advisor-types";
import { readArchive } from "@/lib/archive-storage";
import { postToBackend } from "@/lib/backend-client";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      question?: string;
      focusPersonId?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const question = body.question?.trim();
    if (!question) {
      return NextResponse.json({ error: "question is required." }, { status: 400 });
    }

    const { archive } = await readArchive();
    const backendResult = await postToBackend<AdvisorResponse>("/advisor/answer", {
      archive,
      question,
      focusPersonId: body.focusPersonId?.trim() || undefined,
      history: body.history ?? [],
    });

    if (backendResult) {
      return NextResponse.json(backendResult, { status: 200 });
    }

    const response = await answerArchiveQuestion(
      archive,
      question,
      body.focusPersonId?.trim() || undefined,
      body.history ?? []
    );

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate advisor response.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
