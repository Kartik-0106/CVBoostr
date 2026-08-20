/**
 * Normalizes extracted resume text: collapses excess whitespace, strips control characters,
 * and caps length so a runaway/corrupted extraction can't blow the AI context window or
 * inflate cost.
 */
const MAX_CHARS = 20000;

export function cleanExtractedText(raw: string): string {
  const withoutControlChars = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const collapsedWhitespace = withoutControlChars
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return collapsedWhitespace.length > MAX_CHARS
    ? collapsedWhitespace.slice(0, MAX_CHARS)
    : collapsedWhitespace;
}
