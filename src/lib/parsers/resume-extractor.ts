/**
 * Resume content extractor — parses raw text into structured resume data
 * using regex heuristics and section detection.
 */

import {
  ACTION_VERBS,
  COMMON_SKILLS,
  EMAIL_REGEX,
  GITHUB_REGEX,
  LINKEDIN_REGEX,
  PHONE_REGEX,
  STANDARD_HEADINGS,
  URL_REGEX,
} from "@/lib/constants";
import type {
  Certification,
  ContactDetails,
  Education,
  Experience,
  ParsedResume,
  Project,
} from "@/lib/types/resume";

/** Normalize heading text for comparison */
function normalizeHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim();
}

/** Split resume text into named sections based on heading patterns */
function extractSections(text: string): Record<string, string> {
  const lines = text.split(/\r?\n/);
  const sections: Record<string, string> = {};
  let currentSection = "header";
  let currentContent: string[] = [];

  const headingPattern =
    /^[A-Z][A-Za-z\s/&]{2,40}$|^[A-Z\s]{3,30}$|^[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,4}$/;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const normalized = normalizeHeading(trimmed);
    const isKnownHeading = STANDARD_HEADINGS.some(
      (h) => normalized === h || normalized.includes(h) || h.includes(normalized)
    );
    const looksLikeHeading =
      isKnownHeading ||
      (headingPattern.test(trimmed) && trimmed.length < 45 && !trimmed.includes("@"));

    if (looksLikeHeading && trimmed.length < 50) {
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join("\n").trim();
      }
      currentSection = normalized || trimmed.toLowerCase();
      currentContent = [];
    } else {
      currentContent.push(trimmed);
    }
  }

  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join("\n").trim();
  }

  return sections;
}

/** Extract contact details from resume header text */
function extractContact(text: string): ContactDetails {
  const headerLines = text.split(/\r?\n/).slice(0, 15);
  const headerText = headerLines.join("\n");

  const emails = headerText.match(EMAIL_REGEX);
  const phones = headerText.match(PHONE_REGEX);
  const linkedin = headerText.match(LINKEDIN_REGEX);
  const github = headerText.match(GITHUB_REGEX);
  const urls = headerText.match(URL_REGEX);

  // Name is typically the first non-empty line without special chars
  const nameLine = headerLines.find(
    (l) =>
      l.trim().length > 2 &&
      l.trim().length < 50 &&
      !l.includes("@") &&
      !/\d{3}/.test(l) &&
      !l.toLowerCase().includes("linkedin") &&
      !l.toLowerCase().includes("github")
  );

  // Location heuristic: line with city, state pattern
  const locationLine = headerLines.find((l) =>
    /[A-Za-z]+,\s*[A-Z]{2}/.test(l) || /[A-Za-z]+,\s*[A-Za-z]+/.test(l)
  );

  const website = urls?.find(
    (u) => !u.includes("linkedin") && !u.includes("github")
  );

  return {
    name: nameLine?.trim(),
    email: emails?.[0],
    phone: phones?.[0],
    location: locationLine?.trim(),
    linkedin: linkedin?.[0],
    github: github?.[0],
    website,
  };
}

/** Extract skills from dedicated section and full text */
function extractSkills(text: string, sections: Record<string, string>): string[] {
  const skillSectionKeys = Object.keys(sections).filter((k) =>
    /skill|competenc|technolog|tool|proficien/i.test(k)
  );

  const skillText = skillSectionKeys.map((k) => sections[k]).join(" ");
  const combinedText = `${skillText} ${text}`.toLowerCase();

  const found = new Set<string>();

  // Match known skills
  for (const skill of COMMON_SKILLS) {
    if (combinedText.includes(skill.toLowerCase())) {
      found.add(skill);
    }
  }

  // Extract comma/pipe-separated skills from skill section
  for (const key of skillSectionKeys) {
    const sectionContent = sections[key];
    const parts = sectionContent.split(/[,|•·\n]/);
    for (const part of parts) {
      const cleaned = part.trim();
      if (cleaned.length > 1 && cleaned.length < 40 && !/^\d/.test(cleaned)) {
        found.add(cleaned);
      }
    }
  }

  return Array.from(found).slice(0, 50);
}

/** Parse experience entries from experience section */
function extractExperience(sections: Record<string, string>): Experience[] {
  const expKeys = Object.keys(sections).filter((k) =>
    /experience|employment|work history/i.test(k)
  );
  if (expKeys.length === 0) return [];

  const content = expKeys.map((k) => sections[k]).join("\n\n");
  const blocks = content.split(/\n(?=[A-Z][^\n]{5,60}(?:\||at|@|\d{4}))/);

  const experiences: Experience[] = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length === 0) continue;

    const titleLine = lines[0];
    const companyLine = lines[1] || "";

    // Extract dates from lines
    const dateMatch = block.match(
      /(\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4})\s*[-–—]\s*(\b(?:Present|Current|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{0,4}|\d{1,2}\/\d{4}|\d{4})/i
    );

    const bullets = lines
      .filter((l) => /^[•\-\*▪►]/.test(l.trim()) || /^\s{2,}/.test(l))
      .map((l) => l.replace(/^[•\-\*▪►]\s*/, "").trim())
      .filter((l) => l.length > 10);

    // If no bullet markers, treat lines after first 2 as bullets
    const fallbackBullets =
      bullets.length === 0
        ? lines.slice(2).filter((l) => l.length > 15)
        : bullets;

    if (titleLine.length > 3) {
      experiences.push({
        title: titleLine.replace(/\|.*$/, "").trim(),
        company: companyLine.replace(/\|.*$/, "").trim() || "Unknown",
        startDate: dateMatch?.[1],
        endDate: dateMatch?.[2],
        bullets: fallbackBullets,
      });
    }
  }

  return experiences.slice(0, 10);
}

/** Parse project entries */
function extractProjects(sections: Record<string, string>): Project[] {
  const projKeys = Object.keys(sections).filter((k) => /project/i.test(k));
  if (projKeys.length === 0) return [];

  const content = projKeys.map((k) => sections[k]).join("\n\n");
  const blocks = content.split(/\n(?=[A-Z])/);

  return blocks
    .filter((b) => b.trim().length > 10)
    .slice(0, 8)
    .map((block) => {
      const lines = block.split(/\r?\n/).filter((l) => l.trim());
      const bullets = lines
        .filter((l) => /^[•\-\*]/.test(l.trim()))
        .map((l) => l.replace(/^[•\-\*]\s*/, "").trim());

      return {
        name: lines[0]?.trim() || "Project",
        description: lines[1]?.trim(),
        bullets,
      };
    });
}

/** Parse education entries */
function extractEducation(sections: Record<string, string>): Education[] {
  const eduKeys = Object.keys(sections).filter((k) => /education|academic/i.test(k));
  if (eduKeys.length === 0) return [];

  const content = eduKeys.map((k) => sections[k]).join("\n");
  const lines = content.split(/\r?\n/).filter((l) => l.trim());

  const education: Education[] = [];
  let current: Partial<Education> = {};

  for (const line of lines) {
    const degreeMatch = line.match(
      /(Bachelor|Master|Ph\.?D|B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?|MBA|Associate)[^,\n]*/i
    );
    const gpaMatch = line.match(/GPA[:\s]*(\d\.\d{1,2})/i);
    const dateMatch = line.match(/(\d{4})\s*[-–—]\s*(\d{4}|Present)/i);

    if (degreeMatch) {
      if (current.institution) {
        education.push(current as Education);
      }
      current = {
        degree: degreeMatch[0].trim(),
        institution: line.replace(degreeMatch[0], "").replace(/[,\-–|]/g, "").trim() || line.trim(),
      };
    } else if (!current.institution && line.length > 3) {
      current.institution = line.trim();
    }

    if (gpaMatch) current.gpa = gpaMatch[1];
    if (dateMatch) {
      current.startDate = dateMatch[1];
      current.endDate = dateMatch[2];
    }
  }

  if (current.institution) {
    education.push(current as Education);
  }

  return education.slice(0, 5);
}

/** Parse certifications */
function extractCertifications(sections: Record<string, string>): Certification[] {
  const certKeys = Object.keys(sections).filter((k) =>
    /certif|license|credential/i.test(k)
  );
  if (certKeys.length === 0) return [];

  const content = certKeys.map((k) => sections[k]).join("\n");
  const lines = content.split(/\r?\n/).filter((l) => l.trim());

  return lines
    .filter((l) => l.length > 3)
    .slice(0, 15)
    .map((line) => {
      const dateMatch = line.match(/\b(20\d{2}|19\d{2})\b/);
      return {
        name: line.replace(/\b(20\d{2}|19\d{2})\b/, "").replace(/[•\-\*]/, "").trim(),
        date: dateMatch?.[0],
      };
    });
}

/** Main entry point: build structured resume from raw text */
export function extractResumeData(
  rawText: string,
  fileType: "pdf" | "docx",
  html?: string
): ParsedResume {
  const sections = extractSections(rawText);
  const contact = extractContact(rawText);
  const skills = extractSkills(rawText, sections);

  return {
    rawText,
    html,
    fileType,
    contact,
    skills,
    experience: extractExperience(sections),
    projects: extractProjects(sections),
    education: extractEducation(sections),
    certifications: extractCertifications(sections),
    sections,
  };
}

/** Collect all bullet points from parsed resume */
export function getAllBullets(resume: ParsedResume): string[] {
  const expBullets = resume.experience.flatMap((e) => e.bullets);
  const projBullets = resume.projects.flatMap((p) => p.bullets);
  return [...expBullets, ...projBullets];
}

/** Get full searchable text from resume */
export function getResumeSearchText(resume: ParsedResume): string {
  return [
    resume.rawText,
    resume.skills.join(" "),
    ...resume.experience.map((e) => `${e.title} ${e.company} ${e.bullets.join(" ")}`),
    ...resume.projects.map((p) => `${p.name} ${p.bullets.join(" ")}`),
  ].join(" ").toLowerCase();
}

export { ACTION_VERBS };
