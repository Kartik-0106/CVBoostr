import { Extractor, cleanText, textOf } from "./types";

export const extractBayt: Extractor = () => {
  const jdSelectors = ["#job_description", ".job-description", "[data-automation-id='jobDescription']"];

  let jdText = "";
  for (const sel of jdSelectors) {
    const el = document.querySelector(sel);
    if (el && cleanText(el.textContent).length > 100) {
      jdText = cleanText(el.textContent);
      break;
    }
  }

  const jobTitle = textOf("h1#job_title") || textOf("h1.t-large") || textOf("h1");
  const company = textOf(".jb-company") || textOf("a.jb-company-name");

  if (!jdText) return null;

  return { jobTitle, company, jdText, sourceUrl: location.href, platform: "bayt" };
};
