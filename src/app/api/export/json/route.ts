import { NextRequest, NextResponse } from "next/server";
import type { AnalysisResult } from "@/lib/types/analysis";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const analysis: AnalysisResult = await request.json();

    if (!analysis || !analysis.scores) {
      return NextResponse.json(
        { error: "Invalid analysis data" },
        { status: 400 }
      );
    }

    const json = JSON.stringify(analysis, null, 2);

    return new NextResponse(json, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="resume-analysis-report.json"',
      },
    });
  } catch (error) {
    console.error("JSON export error:", error);
    return NextResponse.json(
      { error: "Failed to generate JSON report" },
      { status: 500 }
    );
  }
}
