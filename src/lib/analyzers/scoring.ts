/**
 * Scoring engine — aggregates all analysis dimensions into
 * a unified score breakdown and overall score.
 */

import type { ATSAnalysis, JDMatchAnalysis, QualityAnalysis, ScoreBreakdown } from "@/lib/types/analysis";

/** Weight configuration for overall score calculation */
const WEIGHTS = {
  atsParsing: 0.2,
  formatting: 0.15,
  contentQuality: 0.25,
  readability: 0.15,
  jdMatch: 0.25,
};

/** Compute weighted overall score from individual dimensions */
export function calculateScores(
  ats: ATSAnalysis,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis,
  hasJobDescription: boolean
): ScoreBreakdown {
  const atsParsingScore = ats.parsingScore;
  const formattingScore = ats.formattingScore;
  const contentQualityScore = quality.contentQualityScore;
  const readabilityScore = quality.readabilityScore;
  const jdMatchScore = hasJobDescription ? jdMatch.matchPercentage : 0;

  let overallScore: number;

  if (hasJobDescription) {
    overallScore = Math.round(
      atsParsingScore * WEIGHTS.atsParsing +
        formattingScore * WEIGHTS.formatting +
        contentQualityScore * WEIGHTS.contentQuality +
        readabilityScore * WEIGHTS.readability +
        jdMatchScore * WEIGHTS.jdMatch
    );
  } else {
    const totalWeight =
      WEIGHTS.atsParsing +
      WEIGHTS.formatting +
      WEIGHTS.contentQuality +
      WEIGHTS.readability;
    overallScore = Math.round(
      ((atsParsingScore * WEIGHTS.atsParsing +
        formattingScore * WEIGHTS.formatting +
        contentQualityScore * WEIGHTS.contentQuality +
        readabilityScore * WEIGHTS.readability) /
        totalWeight) *
        100
    );
  }

  return {
    atsParsingScore,
    formattingScore,
    contentQualityScore,
    readabilityScore,
    jdMatchScore,
    overallScore: Math.max(0, Math.min(100, overallScore)),
  };
}

/** Derive human-readable strengths from analysis results */
export function deriveStrengths(
  ats: ATSAnalysis,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): string[] {
  const strengths: string[] = [];

  if (ats.parsingScore >= 80) {
    strengths.push("Well-structured resume with clear sections for ATS parsing");
  }
  if (ats.formattingScore >= 85) {
    strengths.push("Clean formatting without ATS-blocking elements");
  }
  if (quality.actionVerbCount >= 8) {
    strengths.push(`Strong use of action verbs (${quality.actionVerbCount} unique verbs)`);
  }
  if (quality.quantifiedAchievements.length >= 3) {
    strengths.push(`${quality.quantifiedAchievements.length} quantified achievements demonstrate impact`);
  }
  if (quality.measurableImpact.length >= 2) {
    strengths.push("Multiple bullets show measurable business impact");
  }
  if (quality.readabilityScore >= 75) {
    strengths.push("Good readability — concise and easy to scan");
  }
  if (jdMatch.matchPercentage >= 70) {
    strengths.push(`Strong keyword alignment with job description (${jdMatch.matchPercentage}% match)`);
  }
  if (ats.issues.length === 0) {
    strengths.push("No ATS compatibility issues detected");
  }

  return strengths.slice(0, 6);
}

/** Derive human-readable weaknesses from analysis results */
export function deriveWeaknesses(
  ats: ATSAnalysis,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): string[] {
  const weaknesses: string[] = [];

  const highIssues = ats.issues.filter((i) => i.severity === "high");
  if (highIssues.length > 0) {
    weaknesses.push(`${highIssues.length} critical ATS issue(s): ${highIssues[0].message}`);
  }
  if (quality.weakBullets.length >= 3) {
    weaknesses.push(`${quality.weakBullets.length} weak bullet points need strengthening`);
  }
  if (quality.actionVerbCount < 5) {
    weaknesses.push("Limited variety of action verbs — diversify your language");
  }
  if (quality.quantifiedAchievements.length < 2) {
    weaknesses.push("Few quantified achievements — add numbers and metrics");
  }
  if (jdMatch.missingKeywords.length > 5) {
    weaknesses.push(`${jdMatch.missingKeywords.length} important JD keywords missing from resume`);
  }
  if (ats.nonStandardHeadings.length > 0) {
    weaknesses.push("Non-standard section headings may confuse ATS parsers");
  }
  if (quality.readabilityScore < 60) {
    weaknesses.push("Readability could be improved — shorten sentences");
  }

  return weaknesses.slice(0, 6);
}

/** Get score label and color tier */
export function getScoreTier(score: number): {
  label: string;
  color: string;
} {
  if (score >= 85) return { label: "Excellent", color: "text-emerald-500" };
  if (score >= 70) return { label: "Good", color: "text-blue-500" };
  if (score >= 50) return { label: "Fair", color: "text-amber-500" };
  return { label: "Needs Work", color: "text-red-500" };
}
