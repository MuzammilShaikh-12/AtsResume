/**
 * AI-powered resume suggestions using Groq API (OpenAI-compatible).
 * Falls back to rule-based suggestions when API key is unavailable.
 */

import OpenAI from "openai";
import type { AISuggestion, JDMatchAnalysis, QualityAnalysis } from "@/lib/types/analysis";
import type { ParsedResume } from "@/lib/types/resume";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

function getGroqClient(): OpenAI | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  return new OpenAI({
    apiKey,
    baseURL: GROQ_BASE_URL,
  });
}

function getGroqModel(): string {
  return process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
}

/** Generate rule-based fallback suggestions without AI */
function generateFallbackSuggestions(
  resume: ParsedResume,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): AISuggestion[] {
  const suggestions: AISuggestion[] = [];

  for (const weak of quality.weakBullets.slice(0, 3)) {
    suggestions.push({
      type: "bullet-rewrite",
      original: weak.text,
      suggestion: `Strengthen this bullet by starting with an action verb and adding a quantified result. Example: "Spearheaded [initiative], resulting in [X% improvement] in [metric]."`,
      priority: "high",
    });
  }

  for (const skill of jdMatch.missingKeywords.slice(0, 5)) {
    suggestions.push({
      type: "skill",
      suggestion: `Consider adding "${skill}" to your skills section if you have experience with it — it's mentioned in the job description.`,
      priority: "medium",
    });
  }

  if (quality.quantifiedAchievements.length < 3) {
    suggestions.push({
      type: "improvement",
      suggestion:
        "Add more quantified achievements. Include percentages, dollar amounts, team sizes, or time saved to demonstrate impact.",
      priority: "high",
    });
  }

  if (!resume.contact.linkedin) {
    suggestions.push({
      type: "improvement",
      suggestion: "Add your LinkedIn profile URL to increase recruiter discoverability.",
      priority: "low",
    });
  }

  return suggestions;
}

function parseSuggestionsResponse(content: string): AISuggestion[] {
  const parsed = JSON.parse(content) as
    | AISuggestion[]
    | { suggestions?: AISuggestion[]; items?: AISuggestion[] };

  if (Array.isArray(parsed)) return parsed;
  return parsed.suggestions || parsed.items || [];
}

/** Generate AI-powered suggestions via Groq */
export async function generateAISuggestions(
  resume: ParsedResume,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): Promise<AISuggestion[]> {
  const client = getGroqClient();

  if (!client) {
    return generateFallbackSuggestions(resume, quality, jdMatch);
  }

  try {
    const prompt = `You are an expert resume coach and ATS specialist. Analyze this resume data and provide actionable suggestions.

RESUME SUMMARY:
- Skills: ${resume.skills.join(", ") || "None detected"}
- Experience entries: ${resume.experience.length}
- Weak bullets: ${quality.weakBullets.map((b) => b.text).join(" | ") || "None detected"}
- Missing JD keywords: ${jdMatch.missingKeywords.slice(0, 10).join(", ") || "None provided"}

Return a JSON object with a "suggestions" array containing 5-8 items.
Each item must use this shape:
{"type": "bullet-rewrite"|"achievement"|"skill"|"improvement", "original": "optional original text", "suggestion": "specific actionable advice", "priority": "high"|"medium"|"low"}

Focus on: rewriting weak bullets with metrics, suggesting missing skills, and ATS improvements. Be specific and concise.`;

    const response = await client.chat.completions.create({
      model: getGroqModel(),
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return generateFallbackSuggestions(resume, quality, jdMatch);
    }

    const suggestions = parseSuggestionsResponse(content);

    if (suggestions.length === 0) {
      return generateFallbackSuggestions(resume, quality, jdMatch);
    }

    return suggestions.slice(0, 10);
  } catch (error) {
    console.error("Groq API error:", error);
    return generateFallbackSuggestions(resume, quality, jdMatch);
  }
}
