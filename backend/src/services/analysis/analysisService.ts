import { randomUUID } from "crypto";
import { getAIProvider } from "../ai/AIServiceFactory";
import {
  ANALYSIS_SYSTEM_PROMPT,
  OPTIMIZE_CV_SYSTEM_PROMPT,
  REWRITE_BULLET_SYSTEM_PROMPT,
  buildAnalysisUserPrompt,
  buildOptimizeCvUserPrompt,
  buildRewriteBulletUserPrompt,
} from "../ai/prompts";
import {
  aiAnalysisSchema,
  aiOptimizeCvSchema,
  aiRewriteBulletSchema,
  extractJson,
  validateFactualAccuracy,
} from "./schema";
import { AnalysisResult, AnalyzeRequest, RewriteBulletRequest } from "../../types";
import { logger } from "../../utils/logger";
import { ApiError } from "../../middleware/errorHandler";

const ATS_DISCLAIMER =
  "This ATS score is an estimated compatibility score based on transparent keyword, skill, " +
  "experience, and education matching against the job description. It is not a guarantee of " +
  "ATS system pass-through or interview selection — different ATS platforms score differently.";

async function callAiJson<T>(params: {
  system: string;
  user: string;
  schema: { parse: (v: unknown) => T };
  maxTokens?: number;
}): Promise<T> {
  const provider = getAIProvider();
  const { text, model } = await provider.complete({
    system: params.system,
    user: params.user,
    maxTokens: params.maxTokens ?? 4096,
  });

  let parsedJson: unknown;
  try {
    parsedJson = extractJson(text);
  } catch (err) {
    logger.error("AI response was not valid JSON", { model, preview: text.slice(0, 300) });
    throw new ApiError(502, "The AI service returned an unparsable response. Please try again.");
  }

  try {
    return params.schema.parse(parsedJson);
  } catch (err) {
    logger.error("AI response failed schema validation", { model, error: String(err) });
    throw new ApiError(502, "The AI service returned data in an unexpected shape. Please try again.");
  }
}

/**
 * Full analysis: JD-vs-CV scoring/gap-analysis AND the optimized CV in one logical operation
 * (implemented as two model calls so each prompt stays focused and within comfortable output
 * length — a single combined call tends to truncate the optimized CV text).
 */
export async function runFullAnalysis(req: AnalyzeRequest): Promise<AnalysisResult> {
  const analysisRaw = await callAiJson({
    system: ANALYSIS_SYSTEM_PROMPT,
    user: buildAnalysisUserPrompt(req),
    schema: aiAnalysisSchema,
  });

  const optimizeRaw = await callAiJson({
    system: OPTIMIZE_CV_SYSTEM_PROMPT,
    user: buildOptimizeCvUserPrompt(req),
    schema: aiOptimizeCvSchema,
    maxTokens: 6144,
  });

  const validationWarnings = validateFactualAccuracy(req.cvText, optimizeRaw);
  if (validationWarnings.length > 0) {
    logger.warn("Factual-accuracy validation flagged output", { count: validationWarnings.length });
  }

  const rewrittenBullets = optimizeRaw.rewrittenBullets.map((b) => ({
    ...b,
    id: b.id || randomUUID(),
  }));

  const result: AnalysisResult = {
    overallAtsScore: Math.round(analysisRaw.overallAtsScore),
    scoreBreakdown: analysisRaw.scoreBreakdown,
    matchedKeywords: analysisRaw.matchedKeywords,
    missingKeywords: analysisRaw.missingKeywords,
    partialMatches: analysisRaw.partialMatches,
    recommendedKeywords: analysisRaw.recommendedKeywords,
    matchedSkills: analysisRaw.matchedSkills,
    missingSkills: analysisRaw.missingSkills,
    strengths: analysisRaw.strengths,
    improvementAreas: analysisRaw.improvementAreas,
    requirementsNotDemonstrated: analysisRaw.requirementsNotDemonstrated,
    sectionSuggestions: analysisRaw.sectionSuggestions,
    rewrittenBullets,
    recommendedSkillOrder: analysisRaw.recommendedSkillOrder,
    genuineSkillGaps: analysisRaw.genuineSkillGaps,
    optimizedSummary: optimizeRaw.optimizedSummary,
    optimizedCv: optimizeRaw.optimizedCv,
    finalRecommendations: analysisRaw.finalRecommendations,
    explanations: analysisRaw.explanations,
    disclaimer: ATS_DISCLAIMER,
    validationWarnings,
  };

  return result;
}

export async function rewriteSingleBullet(req: RewriteBulletRequest) {
  const raw = await callAiJson({
    system: REWRITE_BULLET_SYSTEM_PROMPT,
    user: buildRewriteBulletUserPrompt(req),
    schema: aiRewriteBulletSchema,
    maxTokens: 800,
  });

  const suspicious = validateFactualAccuracy(req.cvText, {
    optimizedSummary: "",
    optimizedCv: "",
    rewrittenBullets: [
      { id: "single", original: req.bulletText, rewritten: raw.rewritten, section: req.section, keywordsIncorporated: raw.keywordsIncorporated, rationale: raw.rationale },
    ],
  });

  return {
    id: randomUUID(),
    original: req.bulletText,
    rewritten: raw.rewritten,
    section: req.section,
    keywordsIncorporated: raw.keywordsIncorporated,
    rationale: raw.rationale,
    validationWarnings: suspicious,
  };
}
