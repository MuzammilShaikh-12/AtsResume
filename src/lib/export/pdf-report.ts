/**
 * PDF report generator for analysis results.
 */

import { jsPDF } from "jspdf";
import type { AnalysisResult } from "@/lib/types/analysis";

export function generatePDFReport(analysis: AnalysisResult): ArrayBuffer {
  const doc = new jsPDF();
  const margin = 20;
  let y = margin;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - margin * 2;

  const addLine = (text: string, fontSize = 10, isBold = false) => {
    if (y > 270) {
      doc.addPage();
      y = margin;
    }
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize * 0.45) + 4;
  };

  const addSection = (title: string) => {
    y += 4;
    addLine(title, 14, true);
    y += 2;
  };

  // Header
  addLine("ATS Resume Analysis Report", 20, true);
  addLine(`Generated: ${new Date(analysis.analyzedAt).toLocaleString()}`, 9);
  y += 6;

  // Overall Score
  addSection("Overall Score");
  addLine(`Score: ${analysis.scores.overallScore}/100`);

  // Score Breakdown
  addSection("Score Breakdown");
  addLine(`ATS Parsing: ${analysis.scores.atsParsingScore}/100`);
  addLine(`Formatting: ${analysis.scores.formattingScore}/100`);
  addLine(`Content Quality: ${analysis.scores.contentQualityScore}/100`);
  addLine(`Readability: ${analysis.scores.readabilityScore}/100`);
  if (analysis.scores.jdMatchScore > 0) {
    addLine(`JD Match: ${analysis.scores.jdMatchScore}/100`);
  }

  // Contact
  addSection("Contact Details");
  const c = analysis.resume.contact;
  if (c.name) addLine(`Name: ${c.name}`);
  if (c.email) addLine(`Email: ${c.email}`);
  if (c.phone) addLine(`Phone: ${c.phone}`);

  // Skills
  addSection("Skills");
  addLine(analysis.resume.skills.join(", ") || "No skills detected");

  // ATS Issues
  if (analysis.ats.issues.length > 0) {
    addSection("ATS Issues");
    for (const issue of analysis.ats.issues) {
      addLine(`[${issue.severity.toUpperCase()}] ${issue.message}`);
      addLine(`  → ${issue.recommendation}`, 9);
    }
  }

  // JD Match
  if (analysis.jdMatch.keywords.length > 0) {
    addSection("Job Description Match");
    addLine(`Match: ${analysis.jdMatch.matchPercentage}%`);
    addLine(`Matched: ${analysis.jdMatch.matchedKeywords.join(", ")}`);
    addLine(`Missing: ${analysis.jdMatch.missingKeywords.join(", ")}`);
  }

  // Strengths & Weaknesses
  addSection("Strengths");
  for (const s of analysis.strengths) addLine(`✓ ${s}`);
  addSection("Weaknesses");
  for (const w of analysis.weaknesses) addLine(`✗ ${w}`);

  // AI Suggestions
  addSection("AI Recommendations");
  for (const s of analysis.aiSuggestions) {
    addLine(`[${s.priority}] ${s.suggestion}`, 9);
  }

  return doc.output("arraybuffer");
}
