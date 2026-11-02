import { NextResponse } from "next/server";

import { exportArchiveAsCsv, exportArchiveAsJson } from "@/lib/archive-storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const format = url.searchParams.get("format")?.toLowerCase();

    if (format === "csv") {
      const csv = await exportArchiveAsCsv();

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="know-your-parents-archive.csv"',
        },
      });
    }

    const json = await exportArchiveAsJson();

    return new NextResponse(json, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="know-your-parents-archive.json"',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to export archive.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
