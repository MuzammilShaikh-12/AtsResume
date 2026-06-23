/**
 * PDF resume parser — server-side only.
 * Extracts raw text from PDF buffers using pdf-parse v2.
 */

export async function parsePDF(buffer: Buffer): Promise<{ text: string }> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return { text: result.text };
  } finally {
    await parser.destroy();
  }
}
