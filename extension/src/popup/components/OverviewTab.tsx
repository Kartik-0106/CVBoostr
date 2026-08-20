import { AnalysisResult } from "../lib/types";
import { ScoreGauge } from "./ScoreGauge";
import { ScoreBreakdown } from "./ScoreBreakdown";

export function OverviewTab({ result }: { result: AnalysisResult }) {
  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl2 border border-ink-100 bg-white p-4">
        <ScoreGauge score={result.overallAtsScore} />
        <div className="mt-3 border-t border-ink-100 pt-3">
          <ScoreBreakdown breakdown={result.scoreBreakdown} />
        </div>
      </div>

      <p className="rounded-xl2 bg-ink-100/50 p-3 text-[11px] leading-relaxed text-ink-500">
        {result.disclaimer}
      </p>

      {result.validationWarnings.length > 0 && (
        <div className="rounded-xl2 border border-amber-400/40 bg-amber-400/10 p-3">
          <p className="text-xs font-semibold text-amber-500">Please double-check</p>
          <ul className="mt-1 space-y-1 text-[11px] leading-relaxed text-ink-700">
            {result.validationWarnings.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        <SummaryCard title="Strengths" items={result.strengths} color="#2f8268" />
        <SummaryCard title="Improvement areas" items={result.improvementAreas} color="#c98a1f" />
        <SummaryCard title="Not demonstrated in your CV" items={result.requirementsNotDemonstrated} color="#bd4e37" />
      </div>

      {result.finalRecommendations.length > 0 && (
        <div className="rounded-xl2 border border-ink-100 bg-white p-4">
          <h4 className="font-display text-sm font-semibold text-ink-900">Top recommendations</h4>
          <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
            {result.finalRecommendations.map((rec, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono text-ink-300">{String(i + 1).padStart(2, "0")}</span>
                <span>{rec}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, items, color }: { title: string; items: string[]; color: string }) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-4">
      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold" style={{ color }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        {title}
      </h4>
      <ul className="space-y-1 text-[11px] leading-relaxed text-ink-700">
        {items.map((item, i) => (
          <li key={i}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}
