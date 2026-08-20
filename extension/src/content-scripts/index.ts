import { extractLinkedIn } from "./extractors/linkedin";
import { extractIndeed } from "./extractors/indeed";
import { extractGlassdoor } from "./extractors/glassdoor";
import { extractBayt } from "./extractors/bayt";
import { extractGulfTalent } from "./extractors/gulftalent";
import { extractGeneric } from "./extractors/generic";
import { Extractor } from "./extractors/types";

/**
 * Content script for the pre-declared job board matches in manifest.json. It does NOT push
 * data anywhere automatically — it only responds to an explicit "EXTRACT_JD" message from the
 * popup, so nothing is read off the page unless the user opens the extension and asks for it
 * (privacy-conscious: no background scraping).
 */
function pickExtractor(): Extractor {
  const host = location.hostname;
  if (host.includes("linkedin.com")) return extractLinkedIn;
  if (host.includes("indeed.com")) return extractIndeed;
  if (host.includes("glassdoor.com")) return extractGlassdoor;
  if (host.includes("bayt.com")) return extractBayt;
  if (host.includes("gulftalent.com")) return extractGulfTalent;
  return extractGeneric;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "EXTRACT_JD") {
    try {
      const extractor = pickExtractor();
      const result = extractor() ?? extractGeneric();
      sendResponse({ ok: true, data: result });
    } catch (err) {
      sendResponse({ ok: false, error: (err as Error).message });
    }
    return true; // keep the message channel open for async sendResponse (not strictly needed here, but safe)
  }
  return undefined;
});
