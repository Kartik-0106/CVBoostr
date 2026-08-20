import { AnalysisResult } from "../lib/types";
import { BulletRewriteCard } from "./BulletRewrite";

export function ExperienceTab({ result, cvText, jdText }: { result: AnalysisResult; cvText: string; jdText: string }) {
  const bySection = groupBySection(result.rewrittenBullets);

  if (result.rewrittenBullets.length === 0) {
    return (
      <div className="p-4 text-xs text-ink-500">
        No bullet-level rewrites were generated. Try running the analysis again with a more detailed CV.
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {Object.entries(bySection).map(([section, bullets]) => (
        <div key={section}>
          <h4 className="mb-2 text-xs font-semibold capitalize text-ink-700">{section}</h4>
          <div className="space-y-2">
            {bullets.map((bullet) => (
              <BulletRewriteCard key={bullet.id} bullet={bullet} cvText={cvText} jdText={jdText} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function groupBySection(bullets: AnalysisResult["rewrittenBullets"]) {
  return bullets.reduce<Record<string, AnalysisResult["rewrittenBullets"]>>((acc, b) => {
    (acc[b.section] ??= []).push(b);
    return acc;
  }, {});
}
