import { AnalysisResult } from "../lib/types";

const SECTION_LABELS: Record<string, string> = {
  summary: "Summary",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  certifications: "Certifications",
};

export function SuggestionsTab({ result }: { result: AnalysisResult }) {
  return (
    <div className="space-y-3 p-4">
      {result.sectionSuggestions.map((section) => (
        <div key={section.section} className="rounded-xl2 border border-ink-100 bg-white p-4">
          <h4 className="font-display text-sm font-semibold text-ink-900">{SECTION_LABELS[section.section]}</h4>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{section.currentAssessment}</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
            {section.suggestions.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-0.5 text-brand-500">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {result.explanations.length > 0 && (
        <div className="rounded-xl2 border border-ink-100 bg-white p-4">
          <h4 className="font-display text-sm font-semibold text-ink-900">Why these changes</h4>
          <div className="mt-2 space-y-2">
            {result.explanations.map((e, i) => (
              <div key={i}>
                <p className="text-xs font-semibold text-ink-700">{e.topic}</p>
                <p className="text-[11px] leading-relaxed text-ink-500">{e.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
