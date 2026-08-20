import { useState } from "react";
import { AnalysisResult } from "../lib/types";

interface Props {
  result: AnalysisResult;
  originalCvText: string;
}

export function OptimizedCVTab({ result, originalCvText }: Props) {
  const [view, setView] = useState<"optimized" | "original">("optimized");
  const [copied, setCopied] = useState(false);

  const shownText = view === "optimized" ? result.optimizedCv : originalCvText;

  function handleCopy() {
    navigator.clipboard.writeText(result.optimizedCv);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleDownload() {
    const blob = new Blob([result.optimizedCv], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "optimized-cv.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-3 p-4">
      <div className="rounded-xl2 border border-ink-100 bg-white p-4">
        <h4 className="font-display text-sm font-semibold text-ink-900">Optimized summary</h4>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-700">{result.optimizedSummary}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-1 rounded-full bg-ink-100 p-0.5 text-[11px]">
          <button
            onClick={() => setView("optimized")}
            className={`rounded-full px-2.5 py-1 font-medium ${view === "optimized" ? "bg-white shadow-sm text-brand-700" : "text-ink-500"}`}
          >
            Optimized
          </button>
          <button
            onClick={() => setView("original")}
            className={`rounded-full px-2.5 py-1 font-medium ${view === "original" ? "bg-white shadow-sm text-ink-900" : "text-ink-500"}`}
          >
            Original
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="rounded-full border border-brand-200 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
          >
            {copied ? "Copied!" : "Copy optimized text"}
          </button>
          <button
            onClick={handleDownload}
            className="rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-brand-600"
          >
            Download .txt
          </button>
        </div>
      </div>

      <pre className="whitespace-pre-wrap rounded-xl2 border border-ink-100 bg-white p-4 font-mono text-[11px] leading-relaxed text-ink-900">
        {shownText}
      </pre>
    </div>
  );
}
