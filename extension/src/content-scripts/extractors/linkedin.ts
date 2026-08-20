import { Extractor, cleanText, textOf } from "./types";

/**
 * LinkedIn job pages render the JD inside `.jobs-description__content` or
 * `.jobs-box__html-content` depending on layout (logged-in vs logged-out, and A/B tests).
 * We try a list of known selectors in priority order and fall back to the largest text block
 * inside the job details pane.
 */
export const extractLinkedIn: Extractor = () => {
  const jdSelectors = [
    ".jobs-description__content",
    ".jobs-box__html-content",
    "#job-details",
    ".description__text",
  ];

  let jdText = "";
  for (const sel of jdSelectors) {
    const el = document.querySelector(sel);
    if (el && cleanText(el.textContent).length > 100) {
      jdText = cleanText(el.textContent);
      break;
    }
  }

  const jobTitle =
    textOf("h1.job-details-jobs-unified-top-card__job-title") ||
    textOf(".top-card-layout__title") ||
    textOf("h1");

  const company =
    textOf(".job-details-jobs-unified-top-card__company-name") ||
    textOf(".topcard__org-name-link") ||
    textOf(".top-card-layout__second-subline a");

  if (!jdText) return null;

  return { jobTitle, company, jdText, sourceUrl: location.href, platform: "linkedin" };
};
