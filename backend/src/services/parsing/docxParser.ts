import mammoth from "mammoth";
import { ApiError } from "../../middleware/errorHandler";

/** Extracts plain text from an uploaded DOCX CV using Mammoth.js. */
export async function extractTextFromDocx(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();
    if (!text) {
      throw new ApiError(422, "Could not extract any text from this document.");
    }
    return text;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(422, "Failed to parse DOCX file. Please ensure it is a valid .docx (not .doc).");
  }
}
