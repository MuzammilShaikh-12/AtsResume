"use client";

import { Download, FileJson } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { AnalysisResult } from "@/lib/types/analysis";

interface ExportButtonsProps {
  analysis: AnalysisResult;
}

export function ExportButtons({ analysis }: ExportButtonsProps) {
  const downloadPDF = async () => {
    try {
      const res = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analysis),
      });
      if (!res.ok) throw new Error("PDF export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume-analysis-report.pdf";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF report downloaded");
    } catch {
      toast.error("Failed to download PDF report");
    }
  };

  const downloadJSON = async () => {
    try {
      const res = await fetch("/api/export/json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(analysis),
      });
      if (!res.ok) throw new Error("JSON export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume-analysis-report.json";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("JSON report downloaded");
    } catch {
      toast.error("Failed to download JSON report");
    }
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={downloadPDF}>
        <Download className="mr-2 size-4" />
        PDF Report
      </Button>
      <Button variant="outline" size="sm" onClick={downloadJSON}>
        <FileJson className="mr-2 size-4" />
        JSON Report
      </Button>
    </div>
  );
}
