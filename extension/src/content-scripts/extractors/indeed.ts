import { Extractor, cleanText, textOf } from "./types";

export const extractIndeed: Extractor = () => {
  const jdSelectors = ["#jobDescriptionText", ".jobsearch-jobDescriptionText"];

  let jdText = "";
  for (const sel of jdSelectors) {
    const el = document.querySelector(sel);
    if (el && cleanText(el.textContent).length > 100) {
      jdText = cleanText(el.textContent);
      break;
    }
  }

  const jobTitle =
    textOf('h1[data-testid="jobsearch-JobInfoHeader-title"]') ||
    textOf(".jobsearch-JobInfoHeader-title");

  const company =
    textOf('[data-testid="inlineHeader-companyName"]') ||
    textOf(".jobsearch-InlineCompanyRating div");

  if (!jdText) return null;

  return { jobTitle, company, jdText, sourceUrl: location.href, platform: "indeed" };
};
