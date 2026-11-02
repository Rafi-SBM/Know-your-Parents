import { NextResponse } from "next/server";

import { validateArchive } from "@/lib/archive-schema";
import { readArchive, saveArchive } from "@/lib/archive-storage";
import { FamilyArchive } from "@/lib/archive-types";

export const runtime = "nodejs";

export async function GET() {
  try {
    const result = await readArchive();
    const validation = validateArchive(result.archive);

    return NextResponse.json(
      {
        archive: result.archive,
        integrity: result.integrity,
        integrityCheckPassed: result.integrityCheckPassed,
        validation,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to load archive.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const archive = (await request.json()) as FamilyArchive;
    const result = await saveArchive(archive);

    if (!result.validation.isValid) {
      return NextResponse.json(
        {
          error: "Archive validation failed.",
          validation: result.validation,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        archive: result.archive,
        integrity: result.integrity,
        validation: result.validation,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to save archive.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
