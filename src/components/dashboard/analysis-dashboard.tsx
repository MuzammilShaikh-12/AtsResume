"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalysisResult } from "@/lib/types/analysis";
import { AIRecommendations } from "./ai-recommendations";
import { ATSIssues } from "./ats-issues";
import { ExportButtons } from "./export-buttons";
import { KeywordChart } from "./keyword-chart";
import { MatchedKeywords } from "./matched-keywords";
import { MissingSkills } from "./missing-skills";
import { ParsedResumeCard } from "./parsed-resume-card";
import { ScoreBreakdownCard } from "./score-breakdown";
import { ScoreGauge } from "./score-gauge";
import { StrengthsWeaknesses } from "./strengths-weaknesses";

interface AnalysisDashboardProps {
  analysis: AnalysisResult;
  hasJobDescription: boolean;
}

export function AnalysisDashboard({
  analysis,
  hasJobDescription,
}: AnalysisDashboardProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-6 duration-500">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Analysis Results</h2>
          <p className="text-sm text-muted-foreground">
            Analyzed {new Date(analysis.analyzedAt).toLocaleString()}
          </p>
        </div>
        <ExportButtons analysis={analysis} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="glass-card flex items-center justify-center p-8 lg:col-span-1">
          <ScoreGauge score={analysis.scores.overallScore} label="Overall Score" />
        </Card>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-2">
          <Card className="glass-card flex items-center justify-center p-4">
            <ScoreGauge
              score={analysis.scores.atsParsingScore}
              label="ATS Parsing"
              size="sm"
              delay={200}
            />
          </Card>
          <Card className="glass-card flex items-center justify-center p-4">
            <ScoreGauge
              score={analysis.scores.formattingScore}
              label="Formatting"
              size="sm"
              delay={400}
            />
          </Card>
          <Card className="glass-card flex items-center justify-center p-4">
            <ScoreGauge
              score={analysis.scores.contentQualityScore}
              label="Content"
              size="sm"
              delay={600}
            />
          </Card>
          <Card className="glass-card flex items-center justify-center p-4">
            <ScoreGauge
              score={
                hasJobDescription
                  ? analysis.scores.jdMatchScore
                  : analysis.scores.readabilityScore
              }
              label={hasJobDescription ? "JD Match" : "Readability"}
              size="sm"
              delay={800}
            />
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScoreBreakdownCard
          scores={analysis.scores}
          hasJobDescription={hasJobDescription}
        />
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Keyword Match Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <KeywordChart
              matched={analysis.jdMatch.matchedKeywords}
              missing={analysis.jdMatch.missingKeywords}
            />
          </CardContent>
        </Card>
      </div>

      {hasJobDescription && (
        <div className="grid gap-6 lg:grid-cols-2">
          <MatchedKeywords keywords={analysis.jdMatch.matchedKeywords} />
          <MissingSkills keywords={analysis.jdMatch.missingKeywords} />
        </div>
      )}

      <StrengthsWeaknesses
        strengths={analysis.strengths}
        weaknesses={analysis.weaknesses}
      />

      <ATSIssues issues={analysis.ats.issues} />

      <AIRecommendations suggestions={analysis.aiSuggestions} />

      <ParsedResumeCard resume={analysis.resume} />
    </div>
  );
}
