"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AnalysisDashboard } from "@/components/dashboard/analysis-dashboard";
import { ResumeUpload } from "@/components/dashboard/resume-upload";
import { Header } from "@/components/layout/header";
import type { AnalysisResult } from "@/lib/types/analysis";

export default function HomePage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasJobDescription, setHasJobDescription] = useState(false);

  const handleAnalyze = async (file: File, jobDescription: string) => {
    setIsLoading(true);
    setHasJobDescription(Boolean(jobDescription.trim()));

    try {
      const formData = new FormData();
      formData.append("resume", file);
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription);
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setAnalysis(data);
      toast.success("Resume analyzed successfully!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to analyze resume";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {!analysis ? (
          <div className="mx-auto max-w-2xl space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Optimize Your Resume for ATS
              </h2>
              <p className="mt-3 text-muted-foreground">
                Upload your resume to get instant ATS compatibility analysis,
                keyword matching, and AI-powered improvement suggestions.
              </p>
            </div>
            <ResumeUpload onAnalyze={handleAnalyze} isLoading={isLoading} />
          </div>
        ) : (
          <div className="space-y-6">
            <ResumeUpload onAnalyze={handleAnalyze} isLoading={isLoading} />
            <AnalysisDashboard
              analysis={analysis}
              hasJobDescription={hasJobDescription}
            />
          </div>
        )}
      </main>
    </div>
  );
}
