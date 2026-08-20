interface Props {
  score: number;
}

function bandFor(score: number): { label: string; color: string } {
  if (score >= 80) return { label: "Strong match", color: "#2f8268" };
  if (score >= 60) return { label: "Good match", color: "#c98a1f" };
  return { label: "Needs work", color: "#bd4e37" };
}

/** Radial ATS-score gauge — the hero element of the Overview tab. */
export function ScoreGauge({ score }: Props) {
  const { label, color } = bandFor(score);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="#e7eae8" strokeWidth="10" />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl font-semibold text-ink-900">{score}</span>
          <span className="text-[10px] font-mono uppercase tracking-wide text-ink-500">/ 100</span>
        </div>
      </div>
      <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color, backgroundColor: `${color}1a` }}>
        {label}
      </span>
    </div>
  );
}
