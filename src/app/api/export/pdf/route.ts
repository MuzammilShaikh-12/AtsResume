import { NextRequest, NextResponse } from "next/server";
import { generatePDFReport } from "@/lib/export/pdf-report";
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

    const pdfBuffer = generatePDFReport(analysis);

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="resume-analysis-report.pdf"',
      },
    });
  } catch (error) {
    console.error("PDF export error:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF report" },
      { status: 500 }
    );
  }
}
