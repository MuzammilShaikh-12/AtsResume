/**
 * Job Description matching analyzer — extracts keywords from JD
 * and compares against resume content.
 */

import { COMMON_SKILLS } from "@/lib/constants";
import { getResumeSearchText } from "@/lib/parsers/resume-extractor";
import type { JDMatchAnalysis } from "@/lib/types/analysis";
import type { ParsedResume } from "@/lib/types/resume";

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "as", "is", "was", "are", "were", "be",
  "been", "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "must", "shall", "can",
  "this", "that", "these", "those", "i", "you", "he", "she", "it",
  "we", "they", "what", "which", "who", "whom", "when", "where", "why",
  "how", "all", "each", "every", "both", "few", "more", "most", "other",
  "some", "such", "no", "nor", "not", "only", "own", "same", "so",
  "than", "too", "very", "just", "about", "above", "after", "again",
  "also", "any", "because", "before", "between", "during", "into",
  "through", "under", "until", "while", "work", "working", "role",
  "position", "job", "team", "company", "years", "year", "experience",
  "required", "preferred", "ability", "strong", "excellent", "good",
  "including", "using", "used", "use", "well", "able", "looking",
  "seeking", "join", "our", "your", "their", "new", "etc", "plus",
]);

/** Extract meaningful keywords from job description text */
export function extractJDKeywords(jobDescription: string): string[] {
  const keywords = new Set<string>();
  const lower = jobDescription.toLowerCase();

  // Match known technical skills
  for (const skill of COMMON_SKILLS) {
    if (lower.includes(skill.toLowerCase())) {
      keywords.add(skill);
    }
  }

  // Extract capitalized multi-word terms (often proper nouns / tech names)
  const capitalizedTerms = jobDescription.match(
    /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}\b/g
  );
  if (capitalizedTerms) {
    for (const term of capitalizedTerms) {
      if (term.length > 2 && !STOP_WORDS.has(term.toLowerCase())) {
        keywords.add(term);
      }
    }
  }

  // Extract requirements from bullet-like patterns
  const requirementPatterns = jobDescription.match(
    /(?:required|must have|proficient in|knowledge of|experience with)[:\s]+([^\n.]+)/gi
  );
  if (requirementPatterns) {
    for (const match of requirementPatterns) {
      const parts = match
        .replace(/^(required|must have|proficient in|knowledge of|experience with)[:\s]+/i, "")
        .split(/[,;|&]/)
        .map((p) => p.trim())
        .filter((p) => p.length > 2 && p.length < 40);
      parts.forEach((p) => keywords.add(p));
    }
  }

  // Extract individual significant words (3+ chars, not stop words)
  const words = lower.match(/\b[a-z][a-z0-9+#.]{2,}\b/g) || [];
  const wordFreq = new Map<string, number>();
  for (const word of words) {
    if (!STOP_WORDS.has(word) && word.length >= 4) {
      wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
    }
  }

  // Add frequently mentioned terms
  for (const [word, count] of wordFreq) {
    if (count >= 2) {
      keywords.add(word);
    }
  }

  return Array.from(keywords).slice(0, 60);
}

/** Compare JD keywords against resume and compute match percentage */
export function analyzeJDMatch(
  resume: ParsedResume,
  jobDescription: string
): JDMatchAnalysis {
  if (!jobDescription.trim()) {
    return {
      keywords: [],
      matchedKeywords: [],
      missingKeywords: [],
      matchPercentage: 0,
    };
  }

  const keywords = extractJDKeywords(jobDescription);
  const resumeText = getResumeSearchText(resume);

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const keyword of keywords) {
    const kw = keyword.toLowerCase();
    if (resumeText.includes(kw)) {
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  }

  const matchPercentage =
    keywords.length > 0
      ? Math.round((matchedKeywords.length / keywords.length) * 100)
      : 0;

  return {
    keywords,
    matchedKeywords,
    missingKeywords,
    matchPercentage,
  };
}
