import { AnalysisResult } from "../lib/types";

export function SkillsTab({ result }: { result: AnalysisResult }) {
  const underHighlighted = result.matchedSkills.filter((s) => s.underHighlighted);

  return (
    <div className="space-y-4 p-4">
      {underHighlighted.length > 0 && (
        <div className="rounded-xl2 border border-amber-400/40 bg-amber-400/10 p-3">
          <h4 className="text-xs font-semibold text-amber-500">You have these — but they're buried</h4>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-700">
            These already exist in your CV. They just need to be surfaced more clearly for this role.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {underHighlighted.map((s) => (
              <span key={s.skill} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-amber-600">
                {s.skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <SkillGroup title="Matched skills" skills={result.matchedSkills} color="#226753" />
      <SkillGroup title="Missing skills the JD asks for" skills={result.missingSkills} color="#bd4e37" />

      {result.recommendedSkillOrder.length > 0 && (
        <div className="rounded-xl2 border border-ink-100 bg-white p-4">
          <h4 className="font-display text-sm font-semibold text-ink-900">Recommended skills order</h4>
          <p className="mt-1 text-[11px] text-ink-500">Reorder your Skills section to lead with these, most relevant first.</p>
          <ol className="mt-2 space-y-1 text-xs text-ink-700">
            {result.recommendedSkillOrder.map((skill, i) => (
              <li key={skill} className="flex gap-2">
                <span className="font-mono text-ink-300">{i + 1}</span>
                <span>{skill}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {result.genuineSkillGaps.length > 0 && (
        <div className="rounded-xl2 border border-ink-100 bg-white p-4">
          <h4 className="font-display text-sm font-semibold text-ink-900">Genuine gaps — for learning, not your CV</h4>
          <p className="mt-1 text-[11px] text-ink-500">
            We won't add these to your CV since your background doesn't support them yet.
          </p>
          <div className="mt-3 space-y-3">
            {result.genuineSkillGaps.map((gap) => (
              <div key={gap.skill} className="border-l-2 border-rose-400/50 pl-3">
                <p className="text-xs font-semibold text-ink-900">{gap.skill}</p>
                <p className="mt-0.5 text-[11px] text-ink-500">{gap.whyItMatters}</p>
                <p className="mt-1 text-[11px] font-medium text-brand-700">→ {gap.learningRecommendation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SkillGroup({ title, skills, color }: { title: string; skills: AnalysisResult["matchedSkills"]; color: string }) {
  if (skills.length === 0) return null;
  return (
    <div>
      <h4 className="mb-2 text-xs font-semibold text-ink-700">{title}</h4>
      <div className="flex flex-wrap gap-1.5">
        {skills.map((s) => (
          <span
            key={s.skill}
            className="rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{ backgroundColor: `${color}14`, color }}
            title={s.category}
          >
            {s.skill}
          </span>
        ))}
      </div>
    </div>
  );
}
