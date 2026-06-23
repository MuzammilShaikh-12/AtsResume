/**
 * DOCX resume parser — server-side only.
 * Extracts text and HTML from DOCX buffers using mammoth.
 */

export async function parseDOCX(
  buffer: Buffer
): Promise<{ text: string; html: string }> {
  const mammoth = await import("mammoth");
  const [textResult, htmlResult] = await Promise.all([
    mammoth.extractRawText({ buffer }),
    mammoth.convertToHtml({ buffer }),
  ]);
  return {
    text: textResult.value,
    html: htmlResult.value,
  };
}
