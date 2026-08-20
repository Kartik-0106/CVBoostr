import { AnalysisResult, KeywordMatch } from "../lib/types";

const LEVEL_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  matched: { bg: "#eef7f4", text: "#226753", label: "Matched" },
  partial: { bg: "#fdf3e2", text: "#c98a1f", label: "Partial" },
  missing: { bg: "#fbeae6", text: "#bd4e37", label: "Missing" },
  recommended: { bg: "#eceef7", text: "#3d4b8f", label: "Recommended" },
};

function KeywordChip({ item }: { item: KeywordMatch }) {
  const style = LEVEL_STYLES[item.level];
  return (
    <div className="flex items-center justify-between rounded-lg border border-ink-100 bg-white px-3 py-2">
      <div>
        <span className="font-mono text-xs text-ink-900">{item.keyword}</span>
        {item.foundIn && <p className="text-[10px] text-ink-500">in {item.foundIn}</p>}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-wide text-ink-300">{item.jdRelevance}</span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
          style={{ backgroundColor: style.bg, color: style.text }}
        >
          {style.label}
        </span>
      </div>
    </div>
  );
}

export function KeywordsTab({ result }: { result: AnalysisResult }) {
  const sections: { title: string; items: KeywordMatch[] }[] = [
    { title: "Missing (highest priority first)", items: sortByRelevance(result.missingKeywords) },
    { title: "Partial matches", items: sortByRelevance(result.partialMatches) },
    { title: "Matched", items: sortByRelevance(result.matchedKeywords) },
    { title: "Worth considering", items: sortByRelevance(result.recommendedKeywords) },
  ];

  return (
    <div className="space-y-4 p-4">
      {sections.map(
        (section) =>
          section.items.length > 0 && (
            <div key={section.title}>
              <h4 className="mb-2 text-xs font-semibold text-ink-700">{section.title}</h4>
              <div className="space-y-1.5">
                {section.items.map((item, i) => (
                  <KeywordChip key={`${item.keyword}-${i}`} item={item} />
                ))}
              </div>
            </div>
          )
      )}
    </div>
  );
}

function sortByRelevance(items: KeywordMatch[]): KeywordMatch[] {
  const rank = { high: 0, medium: 1, low: 2 };
  return [...items].sort((a, b) => rank[a.jdRelevance] - rank[b.jdRelevance]);
}
