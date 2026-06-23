/**
 * Main analysis orchestrator — runs all analyzers and produces
 * a complete AnalysisResult.
 */

import { analyzeATS } from "@/lib/analyzers/ats";
import { analyzeJDMatch } from "@/lib/analyzers/jd-match";
import { analyzeQuality } from "@/lib/analyzers/quality";
import {
  calculateScores,
  deriveStrengths,
  deriveWeaknesses,
} from "@/lib/analyzers/scoring";
import { generateAISuggestions } from "@/lib/ai/suggestions";
import { parseResumeFile } from "@/lib/parsers";
import type { AnalysisResult } from "@/lib/types/analysis";

/** Run full resume analysis pipeline */
export async function analyzeResume(
  buffer: Buffer,
  filename: string,
  jobDescription?: string
): Promise<AnalysisResult> {
  const resume = await parseResumeFile(buffer, filename);
  const ats = analyzeATS(resume);
  const jdMatch = analyzeJDMatch(resume, jobDescription || "");
  const quality = analyzeQuality(resume);
  const hasJobDescription = Boolean(jobDescription?.trim());

  const scores = calculateScores(ats, quality, jdMatch, hasJobDescription);
  const strengths = deriveStrengths(ats, quality, jdMatch);
  const weaknesses = deriveWeaknesses(ats, quality, jdMatch);
  const aiSuggestions = await generateAISuggestions(resume, quality, jdMatch);

  return {
    resume,
    ats,
    jdMatch,
    quality,
    aiSuggestions,
    scores,
    strengths,
    weaknesses,
    analyzedAt: new Date().toISOString(),
  };
}
