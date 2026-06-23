import type { ParsedResume } from "./resume";

/** ATS compatibility issue detected during analysis */
export interface ATSIssue {
  type:
    | "tables"
    | "multi-column"
    | "images"
    | "icons"
    | "non-standard-headings"
    | "formatting";
  severity: "low" | "medium" | "high";
  message: string;
  recommendation: string;
}

export interface ATSAnalysis {
  issues: ATSIssue[];
  hasTables: boolean;
  hasMultiColumn: boolean;
  hasImages: boolean;
  hasIcons: boolean;
  nonStandardHeadings: string[];
  formattingIssues: string[];
  parsingScore: number;
  formattingScore: number;
}

export interface JDMatchAnalysis {
  keywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  matchPercentage: number;
}

export interface WeakBullet {
  text: string;
  reason: string;
  section?: string;
}

export interface QualityAnalysis {
  actionVerbs: string[];
  actionVerbCount: number;
  quantifiedAchievements: string[];
  measurableImpact: string[];
  weakBullets: WeakBullet[];
  readabilityScore: number;
  contentQualityScore: number;
}

export interface AISuggestion {
  type: "bullet-rewrite" | "achievement" | "skill" | "improvement";
  original?: string;
  suggestion: string;
  priority: "high" | "medium" | "low";
}

export interface ScoreBreakdown {
  atsParsingScore: number;
  formattingScore: number;
  contentQualityScore: number;
  readabilityScore: number;
  jdMatchScore: number;
  overallScore: number;
}

export interface AnalysisResult {
  resume: ParsedResume;
  ats: ATSAnalysis;
  jdMatch: JDMatchAnalysis;
  quality: QualityAnalysis;
  aiSuggestions: AISuggestion[];
  scores: ScoreBreakdown;
  strengths: string[];
  weaknesses: string[];
  analyzedAt: string;
}
