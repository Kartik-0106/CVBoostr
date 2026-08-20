import { Extractor, cleanText, textOf } from "./types";

export const extractGulfTalent: Extractor = () => {
  const jdSelectors = [".job-description", "#job-description", ".vacancy-description"];

  let jdText = "";
  for (const sel of jdSelectors) {
    const el = document.querySelector(sel);
    if (el && cleanText(el.textContent).length > 100) {
      jdText = cleanText(el.textContent);
      break;
    }
  }

  const jobTitle = textOf("h1.job-title") || textOf("h1");
  const company = textOf(".company-name") || textOf(".employer-name");

  if (!jdText) return null;

  return { jobTitle, company, jdText, sourceUrl: location.href, platform: "gulftalent" };
};
