import { z } from "zod";

const matchLevel = z.enum(["matched", "partial", "missing", "recommended"]);
const relevance = z.enum(["high", "medium", "low"]);

const keywordSchema = z.object({
  keyword: z.string(),
  level: matchLevel,
  jdRelevance: relevance,
  foundIn: z.string().optional(),
});

const skillSchema = z.object({
  skill: z.string(),
  level: matchLevel,
  category: z.enum(["technical", "tool", "framework", "soft", "domain", "certification"]),
  underHighlighted: z.boolean().optional(),
});

const sectionSuggestionSchema = z.object({
  section: z.enum(["summary", "skills", "experience", "projects", "education", "certifications"]),
  currentAssessment: z.string(),
  suggestions: z.array(z.string()),
});

const genuineSkillGapSchema = z.object({
  skill: z.string(),
  whyItMatters: z.string(),
  learningRecommendation: z.string(),
});

/** Raw shape returned by the "analyze" AI call (before we merge in the optimize-cv call). */
export const aiAnalysisSchema = z.object({
  overallAtsScore: z.number().min(0).max(100),
  scoreBreakdown: z.object({
    keywords: z.number().min(0).max(100),
    skills: z.number().min(0).max(100),
    experience: z.number().min(0).max(100),
    education: z.number().min(0).max(100),
  }),
  matchedKeywords: z.array(keywordSchema),
  missingKeywords: z.array(keywordSchema),
  partialMatches: z.array(keywordSchema),
  recommendedKeywords: z.array(keywordSchema),
  matchedSkills: z.array(skillSchema),
  missingSkills: z.array(skillSchema),
  strengths: z.array(z.string()),
  improvementAreas: z.array(z.string()),
  requirementsNotDemonstrated: z.array(z.string()),
  sectionSuggestions: z.array(sectionSuggestionSchema),
  recommendedSkillOrder: z.array(z.string()),
  genuineSkillGaps: z.array(genuineSkillGapSchema),
  finalRecommendations: z.array(z.string()),
  explanations: z.array(z.object({ topic: z.string(), explanation: z.string() })),
});
export type AIAnalysisRaw = z.infer<typeof aiAnalysisSchema>;

const rewrittenBulletSchema = z.object({
  id: z.string(),
  original: z.string(),
  rewritten: z.string(),
  section: z.string(),
  keywordsIncorporated: z.array(z.string()),
  rationale: z.string(),
});

export const aiOptimizeCvSchema = z.object({
  optimizedSummary: z.string(),
  optimizedCv: z.string(),
  rewrittenBullets: z.array(rewrittenBulletSchema),
});
export type AIOptimizeCvRaw = z.infer<typeof aiOptimizeCvSchema>;

export const aiRewriteBulletSchema = z.object({
  rewritten: z.string(),
  keywordsIncorporated: z.array(z.string()),
  rationale: z.string(),
});

/**
 * Strips markdown code fences the model sometimes wraps JSON in despite instructions, and
 * extracts the first top-level JSON object if there's stray prose around it.
 */
export function extractJson(raw: string): unknown {
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }
  return JSON.parse(cleaned);
}

/**
 * Heuristic factual-accuracy guardrail run AFTER the AI response is parsed. This can't catch
 * every possible fabrication (that needs the model to be honest), but it catches the most
 * common and most damaging failure mode: a rewritten bullet introducing a number that never
 * appeared anywhere in the source CV.
 */
export function findFabricatedNumbers(originalCvText: string, rewrittenText: string): string[] {
  const numberPattern = /\b\d[\d,.]*%?\+?\b/g;
  const cvNumbers = new Set((originalCvText.match(numberPattern) ?? []).map(normalizeNumber));
  const rewrittenNumbers = rewrittenText.match(numberPattern) ?? [];

  const suspicious: string[] = [];
  for (const raw of rewrittenNumbers) {
    const normalized = normalizeNumber(raw);
    // Ignore common non-achievement numbers like list bullet markers or years that could be
    // dates already present in a different format; still flag anything not seen verbatim.
    if (!cvNumbers.has(normalized)) {
      suspicious.push(raw);
    }
  }
  return suspicious;
}

function normalizeNumber(n: string): string {
  return n.replace(/,/g, "").trim();
}

/**
 * Runs the fabricated-number check across every rewritten bullet + the optimized summary/CV,
 * returning human-readable warnings to surface in the UI. This does not block the response —
 * it flags it, because a false positive (e.g. the AI reused a percentage phrased slightly
 * differently) shouldn't hide otherwise-good output. The user always sees the warning.
 */
export function validateFactualAccuracy(originalCvText: string, optimized: AIOptimizeCvRaw): string[] {
  const warnings: string[] = [];

  for (const bullet of optimized.rewrittenBullets) {
    const suspicious = findFabricatedNumbers(originalCvText, bullet.rewritten);
    if (suspicious.length > 0) {
      warnings.push(
        `Possible fabricated number(s) [${suspicious.join(", ")}] in rewritten bullet: "${bullet.rewritten.slice(0, 80)}..." — please verify against your original CV.`
      );
    }
  }

  const summarySuspicious = findFabricatedNumbers(originalCvText, optimized.optimizedSummary);
  if (summarySuspicious.length > 0) {
    warnings.push(
      `Possible fabricated number(s) [${summarySuspicious.join(", ")}] in the optimized summary — please verify.`
    );
  }

  return warnings;
}
