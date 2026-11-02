import { NextResponse } from "next/server";

import { readArchive } from "@/lib/archive-storage";
import { commitIngestionToArchive } from "@/lib/ingestion";
import { CommitIngestionInput } from "@/lib/ingestion-types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CommitIngestionInput;

    if (!body?.preview || !body.personId || !body.privacy) {
      return NextResponse.json(
        { error: "preview, personId, and privacy are required." },
        { status: 400 }
      );
    }

    const current = await readArchive();
    const result = await commitIngestionToArchive(current.archive, body);

    if (!result.validation.isValid) {
      return NextResponse.json(
        {
          error: "Ingested archive failed validation.",
          validation: result.validation,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to commit ingestion result.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
