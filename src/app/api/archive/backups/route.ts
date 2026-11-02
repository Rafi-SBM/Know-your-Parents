import { NextResponse } from "next/server";

import {
  listBackups,
  readArchive,
  restoreArchiveFromBackup,
} from "@/lib/archive-storage";

export const runtime = "nodejs";

export async function GET() {
  try {
    const backups = await listBackups();
    return NextResponse.json({ backups }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to list backups.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { fileName?: string };
    if (!body.fileName) {
      return NextResponse.json(
        { error: "fileName is required." },
        { status: 400 }
      );
    }

    const result = await restoreArchiveFromBackup(body.fileName);
    if (!result.validation.isValid) {
      return NextResponse.json(
        {
          error: "Backup archive failed validation.",
          validation: result.validation,
        },
        { status: 400 }
      );
    }

    const latest = await readArchive();
    const backups = await listBackups();

    return NextResponse.json(
      {
        archive: latest.archive,
        integrity: latest.integrity,
        integrityCheckPassed: latest.integrityCheckPassed,
        backups,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to restore backup.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
