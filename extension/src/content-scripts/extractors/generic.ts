import { Extractor, cleanText } from "./types";

/**
 * Fallback for arbitrary company career pages (Greenhouse, Lever, Workday, Ashby, custom
 * sites). Heuristic: find the largest visible text block that looks like a job posting
 * (contains common JD section words) rather than relying on site-specific selectors.
 */
export const extractGeneric: Extractor = () => {
  const candidates = Array.from(
    document.querySelectorAll("main, article, [role='main'], .job-description, #content, body")
  );

  const jdKeywordPattern = /(responsibilit|requirement|qualification|about the role|what you.ll do|who you are)/i;

  let best: { el: Element; score: number } | null = null;
  for (const el of candidates) {
    const text = cleanText(el.textContent);
    if (text.length < 200) continue;
    const score = text.length + (jdKeywordPattern.test(text) ? 2000 : 0);
    if (!best || score > best.score) best = { el, score };
  }

  if (!best) return null;

  const jdText = cleanText(best.el.textContent).slice(0, 20000);
  const jobTitle = cleanText(document.querySelector("h1")?.textContent) || cleanText(document.title);

  return { jobTitle, company: "", jdText, sourceUrl: location.href, platform: "generic" };
};
