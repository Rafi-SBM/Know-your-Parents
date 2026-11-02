import { NextResponse } from "next/server";

import { saveArchive } from "@/lib/archive-storage";
import { FamilyArchive } from "@/lib/archive-types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const incomingArchive = (await request.json()) as FamilyArchive;
    const saveResult = await saveArchive(incomingArchive);

    if (!saveResult.validation.isValid) {
      return NextResponse.json(
        {
          error: "Imported archive is not valid.",
          validation: saveResult.validation,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        archive: saveResult.archive,
        validation: saveResult.validation,
        integrity: saveResult.integrity,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to import archive.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
