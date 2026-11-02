import { NextResponse } from "next/server";

import { postFormToBackend } from "@/lib/backend-client";
import { createIngestionPreview } from "@/lib/ingestion";
import { IngestionPreview } from "@/lib/ingestion-types";

export const runtime = "nodejs";
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const personId = String(formData.get("personId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const narratorName = String(formData.get("narratorName") ?? "").trim();
    const privacy = String(formData.get("privacy") ?? "family").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A source file is required." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "This source is too large. Please keep uploads under 25 MB for the free-tier launch." },
        { status: 413 }
      );
    }

    if (!personId) {
      return NextResponse.json({ error: "personId is required." }, { status: 400 });
    }

    const backendForm = new FormData();
    backendForm.set("file", file);
    backendForm.set("personId", personId);
    backendForm.set("title", title);
    backendForm.set("narratorName", narratorName);
    backendForm.set("privacy", privacy);

    const backendPreview = await postFormToBackend<IngestionPreview>(
      "/ingest/preview",
      backendForm
    );

    if (backendPreview) {
      return NextResponse.json({ preview: backendPreview }, { status: 200 });
    }

    const preview = await createIngestionPreview(file, {
      personId,
      title: title || undefined,
      narratorName: narratorName || undefined,
      privacy: privacy === "private" || privacy === "public" ? privacy : "family",
    });

    return NextResponse.json({ preview }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to generate ingestion preview.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
