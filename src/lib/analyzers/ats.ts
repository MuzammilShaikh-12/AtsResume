/**
 * ATS compatibility analyzer — detects formatting issues that may
 * cause problems with Applicant Tracking Systems.
 */

import { STANDARD_HEADINGS } from "@/lib/constants";
import type { ATSAnalysis, ATSIssue } from "@/lib/types/analysis";
import type { ParsedResume } from "@/lib/types/resume";

function normalizeHeading(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
}

/** Detect non-standard section headings */
function detectNonStandardHeadings(resume: ParsedResume): string[] {
  const headings = Object.keys(resume.sections).filter((h) => h !== "header");
  return headings.filter((h) => {
    const norm = normalizeHeading(h);
    return !STANDARD_HEADINGS.some(
      (std) => norm === std || norm.includes(std) || std.includes(norm)
    );
  });
}

/** Analyze HTML content from DOCX for structural ATS issues */
function analyzeHtml(html?: string): {
  hasTables: boolean;
  hasImages: boolean;
  hasMultiColumn: boolean;
  hasIcons: boolean;
} {
  if (!html) {
    return {
      hasTables: false,
      hasImages: false,
      hasMultiColumn: false,
      hasIcons: false,
    };
  }

  return {
    hasTables: /<table/i.test(html),
    hasImages: /<img/i.test(html),
    hasMultiColumn:
      /column-count/i.test(html) ||
      /mso-columns/i.test(html) ||
      /display:\s*flex/i.test(html),
    hasIcons:
      /<svg/i.test(html) ||
      /wingdings|symbol/i.test(html) ||
      /&#\d+;/.test(html),
  };
}

/** Detect formatting issues from plain text patterns */
function detectTextFormattingIssues(text: string): string[] {
  const issues: string[] = [];

  // Excessive special characters / decorative elements
  if (/[█▓▒░■□▪▫●○◆◇★☆✓✔✗✘►▶]/.test(text)) {
    issues.push("Decorative symbols or icons detected in text");
  }

  // Header/footer artifacts common in Word exports
  if (/page \d+ of \d+/i.test(text)) {
    issues.push("Page header/footer text detected");
  }

  // Tab-heavy layout (multi-column indicator)
  const tabLines = text.split("\n").filter((l) => (l.match(/\t/g) || []).length >= 2);
  if (tabLines.length > 3) {
    issues.push("Tab-based multi-column layout detected");
  }

  // Excessive ALL CAPS sections
  const capsLines = text.split("\n").filter((l) => {
    const trimmed = l.trim();
    return trimmed.length > 10 && trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed);
  });
  if (capsLines.length > 5) {
    issues.push("Excessive ALL CAPS text may reduce ATS readability");
  }

  // Very long lines without breaks (possible table row)
  const longLines = text.split("\n").filter((l) => l.trim().length > 150);
  if (longLines.length > 2) {
    issues.push("Very long unbroken lines detected (possible table content)");
  }

  return issues;
}

/** Calculate ATS parsing score based on structure quality */
function calculateParsingScore(resume: ParsedResume, issues: ATSIssue[]): number {
  let score = 100;

  // Deduct for missing key sections
  const sectionKeys = Object.keys(resume.sections).join(" ").toLowerCase();
  if (!/experience|employment/i.test(sectionKeys)) score -= 15;
  if (!/education/i.test(sectionKeys)) score -= 10;
  if (!/skill/i.test(sectionKeys)) score -= 10;

  // Deduct for missing contact info
  if (!resume.contact.email) score -= 10;
  if (!resume.contact.phone) score -= 5;

  // Deduct for sparse content
  if (resume.experience.length === 0) score -= 15;
  if (resume.skills.length < 3) score -= 10;

  // Deduct per issue severity
  for (const issue of issues) {
    if (issue.severity === "high") score -= 15;
    else if (issue.severity === "medium") score -= 8;
    else score -= 3;
  }

  return Math.max(0, Math.min(100, score));
}

/** Calculate formatting score */
function calculateFormattingScore(issues: ATSIssue[]): number {
  let score = 100;
  for (const issue of issues) {
    if (issue.type === "tables") score -= 20;
    if (issue.type === "multi-column") score -= 15;
    if (issue.type === "images") score -= 15;
    if (issue.type === "icons") score -= 10;
    if (issue.type === "non-standard-headings") score -= 5;
    if (issue.type === "formatting") score -= 8;
  }
  return Math.max(0, Math.min(100, score));
}

/** Main ATS analysis entry point */
export function analyzeATS(resume: ParsedResume): ATSAnalysis {
  const issues: ATSIssue[] = [];
  const htmlAnalysis = analyzeHtml(resume.html);
  const nonStandardHeadings = detectNonStandardHeadings(resume);
  const formattingIssues = detectTextFormattingIssues(resume.rawText);

  if (htmlAnalysis.hasTables) {
    issues.push({
      type: "tables",
      severity: "high",
      message: "Tables detected in resume",
      recommendation:
        "Replace tables with simple bullet points. ATS systems often fail to parse table content correctly.",
    });
  }

  if (htmlAnalysis.hasMultiColumn) {
    issues.push({
      type: "multi-column",
      severity: "high",
      message: "Multi-column layout detected",
      recommendation:
        "Use a single-column layout. Multi-column formats can scramble text order in ATS parsing.",
    });
  }

  if (htmlAnalysis.hasImages) {
    issues.push({
      type: "images",
      severity: "medium",
      message: "Images detected in resume",
      recommendation:
        "Remove images and graphics. ATS cannot read image content — use text instead.",
    });
  }

  if (htmlAnalysis.hasIcons) {
    issues.push({
      type: "icons",
      severity: "medium",
      message: "Icons or special symbols detected",
      recommendation:
        "Replace icon fonts and special symbols with standard bullet points (• or -).",
    });
  }

  for (const heading of nonStandardHeadings) {
    issues.push({
      type: "non-standard-headings",
      severity: "low",
      message: `Non-standard section heading: "${heading}"`,
      recommendation: `Rename to a standard heading like "Experience", "Education", or "Skills".`,
    });
  }

  for (const fmt of formattingIssues) {
    issues.push({
      type: "formatting",
      severity: "medium",
      message: fmt,
      recommendation: "Simplify formatting to improve ATS compatibility.",
    });
  }

  const parsingScore = calculateParsingScore(resume, issues);
  const formattingScore = calculateFormattingScore(issues);

  return {
    issues,
    hasTables: htmlAnalysis.hasTables,
    hasMultiColumn: htmlAnalysis.hasMultiColumn,
    hasImages: htmlAnalysis.hasImages,
    hasIcons: htmlAnalysis.hasIcons,
    nonStandardHeadings,
    formattingIssues,
    parsingScore,
    formattingScore,
  };
}
