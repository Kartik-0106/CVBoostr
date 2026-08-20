import { Extractor, cleanText, textOf } from "./types";

export const extractGlassdoor: Extractor = () => {
  const jdSelectors = [
    ".JobDetails_jobDescription__uW_fK",
    "[data-test='jobDescriptionContent']",
    ".jobDescriptionContent",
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
    textOf(".JobDetails_jobTitle__Rw_gn") || textOf("[data-test='job-title']") || textOf("h1");

  const company =
    textOf(".EmployerProfile_employerNameHeading__bXBYr") ||
    textOf("[data-test='employer-name']");

  if (!jdText) return null;

  return { jobTitle, company, jdText, sourceUrl: location.href, platform: "glassdoor" };
};
