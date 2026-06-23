/**
 * Unified file parser — routes to PDF or DOCX parser based on file type.
 */

import { parseDOCX } from "./docx";
import { parsePDF } from "./pdf";
import { extractResumeData } from "./resume-extractor";
import type { ParsedResume } from "@/lib/types/resume";

export type SupportedFileType = "pdf" | "docx";

export function getFileType(filename: string): SupportedFileType | null {
  const ext = filename.toLowerCase().split(".").pop();
  if (ext === "pdf") return "pdf";
  if (ext === "docx") return "docx";
  return null;
}

/** Parse uploaded resume buffer into structured data */
export async function parseResumeFile(
  buffer: Buffer,
  filename: string
): Promise<ParsedResume> {
  const fileType = getFileType(filename);
  if (!fileType) {
    throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
  }

  if (fileType === "pdf") {
    const { text } = await parsePDF(buffer);
    return extractResumeData(text, "pdf");
  }

  const { text, html } = await parseDOCX(buffer);
  return extractResumeData(text, "docx", html);
}
