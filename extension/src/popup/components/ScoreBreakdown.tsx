import { ScoreBreakdown as ScoreBreakdownType } from "../lib/types";

const ROWS: { key: keyof ScoreBreakdownType; label: string }[] = [
  { key: "keywords", label: "Keywords" },
  { key: "skills", label: "Skills" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
];

export function ScoreBreakdown({ breakdown }: { breakdown: ScoreBreakdownType }) {
  return (
    <div className="space-y-2.5">
      {ROWS.map(({ key, label }) => {
        const value = breakdown[key];
        return (
          <div key={key}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-ink-700">{label}</span>
              <span className="font-mono text-ink-500">{value}/100</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
