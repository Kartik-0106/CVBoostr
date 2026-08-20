import { useState } from "react";

interface Props {
  jdText: string;
  jobTitle?: string;
  company?: string;
  onChange: (jdText: string, meta?: { jobTitle?: string; company?: string; sourceUrl?: string }) => void;
}

async function extractFromCurrentTab(): Promise<{
  ok: boolean;
  data?: { jobTitle: string; company: string; jdText: string; sourceUrl: string };
  error?: string;
}> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return { ok: false, error: "No active tab." };

  const knownHosts = ["linkedin.com", "indeed.com", "glassdoor.com", "bayt.com", "gulftalent.com"];
  const isKnown = knownHosts.some((h) => tab.url?.includes(h));

  try {
    if (isKnown) {
      const response = await chrome.tabs.sendMessage(tab.id, { type: "EXTRACT_JD" });
      return response;
    }
    const response = await chrome.runtime.sendMessage({ type: "EXTRACT_JD_ACTIVE_TAB" });
    return response;
  } catch {
    return { ok: false, error: "Couldn't read this page. Try pasting the job description instead." };
  }
}

export function JDInput({ jdText, jobTitle, company, onChange }: Props) {
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  async function handleExtract() {
    setExtracting(true);
    setExtractError(null);
    const result = await extractFromCurrentTab();
    setExtracting(false);
    if (result.ok && result.data?.jdText) {
      onChange(result.data.jdText, {
        jobTitle: result.data.jobTitle,
        company: result.data.company,
        sourceUrl: result.data.sourceUrl,
      });
    } else {
      setExtractError(result.error ?? "Couldn't find a job description on this page.");
    }
  }

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink-900">Job description</h3>
        <button
          onClick={handleExtract}
          disabled={extracting}
          className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {extracting ? "Reading page..." : "Extract from this tab"}
        </button>
      </div>

      {(jobTitle || company) && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {jobTitle && (
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">{jobTitle}</span>
          )}
          {company && (
            <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-700">{company}</span>
          )}
        </div>
      )}

      <textarea
        value={jdText}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the job description here, or click Extract from this tab on a supported job posting..."
        rows={6}
        className="w-full resize-none rounded-xl2 border border-ink-100 bg-ink-100/30 p-3 text-xs leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-brand-400"
      />

      {extractError && <p className="mt-2 text-xs text-rose-500">{extractError}</p>}
      {jdText && !extractError && (
        <p className="mt-2 text-[11px] text-ink-500">{jdText.length.toLocaleString()} characters loaded</p>
      )}
    </div>
  );
}
