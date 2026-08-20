import pdfParse from "pdf-parse";
import { ApiError } from "../../middleware/errorHandler";

/** Extracts plain text from an uploaded PDF CV. Runs server-side as a fallback / for
 * consistency, though the extension also ships a client-side PDF.js path for instant preview
 * before upload (see extension/src/popup/hooks/useCVParser.ts). */
export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  try {
    const result = await pdfParse(buffer);
    const text = result.text.trim();
    if (!text) {
      throw new ApiError(422, "Could not extract any text from this PDF. It may be a scanned image — try pasting the CV text instead.");
    }
    return text;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(422, "Failed to parse PDF file. Please ensure it is a valid, non-corrupted PDF.");
  }
}
