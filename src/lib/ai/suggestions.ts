/**
 * AI-powered resume suggestions using OpenAI API.
 * Falls back to rule-based suggestions when API key is unavailable.
 */

import OpenAI from "openai";
import type { AISuggestion } from "@/lib/types/analysis";
import type { ParsedResume } from "@/lib/types/resume";
import type { QualityAnalysis } from "@/lib/types/analysis";
import type { JDMatchAnalysis } from "@/lib/types/analysis";

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

/** Generate rule-based fallback suggestions without AI */
function generateFallbackSuggestions(
  resume: ParsedResume,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): AISuggestion[] {
  const suggestions: AISuggestion[] = [];

  // Suggest rewrites for weak bullets
  for (const weak of quality.weakBullets.slice(0, 3)) {
    suggestions.push({
      type: "bullet-rewrite",
      original: weak.text,
      suggestion: `Strengthen this bullet by starting with an action verb and adding a quantified result. Example: "Spearheaded [initiative], resulting in [X% improvement] in [metric]."`,
      priority: "high",
    });
  }

  // Suggest missing skills
  for (const skill of jdMatch.missingKeywords.slice(0, 5)) {
    suggestions.push({
      type: "skill",
      suggestion: `Consider adding "${skill}" to your skills section if you have experience with it — it's mentioned in the job description.`,
      priority: "medium",
    });
  }

  // General improvements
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

/** Generate AI-powered suggestions via OpenAI */
export async function generateAISuggestions(
  resume: ParsedResume,
  quality: QualityAnalysis,
  jdMatch: JDMatchAnalysis
): Promise<AISuggestion[]> {
  const client = getOpenAIClient();

  if (!client) {
    return generateFallbackSuggestions(resume, quality, jdMatch);
  }

  try {
    const prompt = `You are an expert resume coach and ATS specialist. Analyze this resume data and provide actionable suggestions.

RESUME SUMMARY:
- Skills: ${resume.skills.join(", ")}
- Experience entries: ${resume.experience.length}
- Weak bullets: ${quality.weakBullets.map((b) => b.text).join(" | ")}
- Missing JD keywords: ${jdMatch.missingKeywords.slice(0, 10).join(", ")}

Provide 5-8 specific suggestions in JSON array format:
[{"type": "bullet-rewrite"|"achievement"|"skill"|"improvement", "original": "optional original text", "suggestion": "specific actionable advice", "priority": "high"|"medium"|"low"}]

Focus on: rewriting weak bullets with metrics, suggesting missing skills, and ATS improvements. Be specific and concise.`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return generateFallbackSuggestions(resume, quality, jdMatch);
    }

    const parsed = JSON.parse(content);
    const suggestions: AISuggestion[] = Array.isArray(parsed)
      ? parsed
      : parsed.suggestions || parsed.items || [];

    if (suggestions.length === 0) {
      return generateFallbackSuggestions(resume, quality, jdMatch);
    }

    return suggestions.slice(0, 10);
  } catch (error) {
    console.error("OpenAI API error:", error);
    return generateFallbackSuggestions(resume, quality, jdMatch);
  }
}
