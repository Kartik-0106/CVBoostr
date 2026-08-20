/// <reference types="chrome" />

/**
 * Background service worker. Kept intentionally thin — almost all logic lives in the popup
 * (which only runs while open, so there's no persistent background scraping or polling).
 *
 * Responsibilities:
 * 1. On install, seed default settings in chrome.storage.
 * 2. Relay an on-demand JD extraction request for pages NOT covered by the declared
 *    content_scripts (arbitrary company career pages). This uses `activeTab`, which is only
 *    granted for the tab the user is actively looking at when they click the extension icon —
 *    no broad host permission needed, and nothing runs unless the user asks for it.
 */

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.storage.local.set({
      settings: { autoExtractOnOpen: true },
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "EXTRACT_JD_ACTIVE_TAB") {
    (async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) {
          sendResponse({ ok: false, error: "No active tab found." });
          return;
        }

        const [{ result }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: extractJdFromCurrentPage,
        });

        sendResponse({ ok: true, data: result });
      } catch (err) {
        sendResponse({ ok: false, error: (err as Error).message });
      }
    })();
    return true; // async response
  }
  return undefined;
});

/**
 * Injected directly into the page via chrome.scripting.executeScript — must be a
 * self-contained function (no imports) since it's serialized and run in the page context.
 * Mirrors the heuristic in content-scripts/extractors/generic.ts.
 */
function extractJdFromCurrentPage() {
  function cleanText(s: string | null | undefined): string {
    return (s ?? "").replace(/\s+/g, " ").trim();
  }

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

  return {
    jobTitle: cleanText(document.querySelector("h1")?.textContent) || cleanText(document.title),
    company: "",
    jdText: cleanText(best.el.textContent).slice(0, 20000),
    sourceUrl: location.href,
    platform: "generic",
  };
}
