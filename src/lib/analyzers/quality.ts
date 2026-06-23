/**
 * Resume quality analyzer — evaluates content strength,
 * action verbs, quantified achievements, and readability.
 */

import { ACTION_VERBS, WEAK_PHRASES } from "@/lib/constants";
import { getAllBullets } from "@/lib/parsers/resume-extractor";
import type { QualityAnalysis, WeakBullet } from "@/lib/types/analysis";
import type { ParsedResume } from "@/lib/types/resume";

/** Detect action verbs used in resume bullets */
function findActionVerbs(bullets: string[]): string[] {
  const found = new Set<string>();
  for (const bullet of bullets) {
    const words = bullet.toLowerCase().split(/\s+/);
    for (const verb of ACTION_VERBS) {
      if (words.some((w) => w.replace(/[^a-z]/g, "") === verb)) {
        found.add(verb);
      }
    }
  }
  return Array.from(found);
}

/** Find bullets with quantified achievements (numbers, percentages) */
function findQuantifiedAchievements(bullets: string[]): string[] {
  return bullets.filter((b) => {
    return (
      /\d+%/.test(b) ||
      /\$[\d,]+/.test(b) ||
      /\d+[kKmM]\b/.test(b) ||
      /\b\d{2,}\b/.test(b)
    );
  });
}

/** Find bullets demonstrating measurable business impact */
function findMeasurableImpact(bullets: string[]): string[] {
  const impactPatterns = [
    /increas/i, /decreas/i, /reduc/i, /improv/i, /grew/i, /grew/i,
    /saved/i, /generated/i, /revenue/i, /cost/i, /efficien/i,
    /productiv/i, /performan/i, /roi/i, /retention/i, /conversion/i,
    /%\s/, /\$\d/, /\d+x/i, /users/i, /customers/i, /clients/i,
  ];
  return bullets.filter((b) => impactPatterns.some((p) => p.test(b)));
}

/** Identify weak bullet points lacking impact */
function findWeakBullets(bullets: string[]): WeakBullet[] {
  const weak: WeakBullet[] = [];

  for (const bullet of bullets) {
    const lower = bullet.toLowerCase();
    const reasons: string[] = [];

    // Check for weak/passive phrases
    for (const phrase of WEAK_PHRASES) {
      if (lower.includes(phrase)) {
        reasons.push(`Contains weak phrase: "${phrase}"`);
      }
    }

    // No action verb at start
    const firstWord = lower.split(/\s+/)[0]?.replace(/[^a-z]/g, "");
    if (firstWord && !ACTION_VERBS.includes(firstWord)) {
      reasons.push("Does not start with a strong action verb");
    }

    // No quantification
    if (!/\d/.test(bullet)) {
      reasons.push("Lacks quantified results or metrics");
    }

    // Too short
    if (bullet.length < 30) {
      reasons.push("Too brief — add more detail and impact");
    }

    // Too vague
    if (bullet.split(/\s+/).length < 6) {
      reasons.push("Too vague — expand with specifics");
    }

    if (reasons.length >= 2) {
      weak.push({
        text: bullet,
        reason: reasons.slice(0, 2).join("; "),
      });
    }
  }

  return weak.slice(0, 10);
}

/** Calculate Flesch-Kincaid inspired readability score (0-100) */
function calculateReadability(text: string): number {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 5);
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const syllables = words.reduce((acc, word) => {
    return acc + Math.max(1, word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/gi)?.length || 1);
  }, 0);

  if (sentences.length === 0 || words.length === 0) return 50;

  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = syllables / words.length;

  // Simplified readability: penalize very long sentences and complex words
  let score = 100;
  if (avgWordsPerSentence > 25) score -= 20;
  else if (avgWordsPerSentence > 18) score -= 10;
  if (avgSyllablesPerWord > 2) score -= 15;
  else if (avgSyllablesPerWord > 1.5) score -= 5;

  return Math.max(0, Math.min(100, score));
}

/** Calculate content quality score */
function calculateContentQuality(
  actionVerbCount: number,
  quantifiedCount: number,
  weakCount: number,
  totalBullets: number
): number {
  let score = 60;

  if (totalBullets > 0) {
    const verbRatio = Math.min(actionVerbCount / totalBullets, 1);
    const quantRatio = Math.min(quantifiedCount / totalBullets, 1);
    const weakRatio = weakCount / totalBullets;

    score += verbRatio * 20;
    score += quantRatio * 20;
    score -= weakRatio * 30;
  }

  return Math.max(0, Math.min(100, Math.round(score)));
}

/** Main quality analysis entry point */
export function analyzeQuality(resume: ParsedResume): QualityAnalysis {
  const bullets = getAllBullets(resume);
  const actionVerbs = findActionVerbs(bullets);
  const quantifiedAchievements = findQuantifiedAchievements(bullets);
  const measurableImpact = findMeasurableImpact(bullets);
  const weakBullets = findWeakBullets(bullets);
  const readabilityScore = calculateReadability(resume.rawText);
  const contentQualityScore = calculateContentQuality(
    actionVerbs.length,
    quantifiedAchievements.length,
    weakBullets.length,
    bullets.length
  );

  return {
    actionVerbs,
    actionVerbCount: actionVerbs.length,
    quantifiedAchievements,
    measurableImpact,
    weakBullets,
    readabilityScore,
    contentQualityScore,
  };
}
