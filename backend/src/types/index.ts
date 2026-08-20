/**
 * Core domain types shared across the backend. The extension keeps a mirrored copy in
 * `extension/src/shared/types.ts` — the two are kept in sync manually since the extension
 * and backend are independent npm packages (no shared package to keep the extension bundle
 * small and dependency-free of backend tooling).
 */

export type MatchLevel = "matched" | "partial" | "missing" | "recommended";

export interface KeywordMatch {
  keyword: string;
  level: MatchLevel;
  /** How often / how prominently the keyword appears in the JD — used for prioritization. */
  jdRelevance: "high" | "medium" | "low";
  /** Where in the CV it was found, if at all. */
  foundIn?: string;
}

export interface SkillMatch {
  skill: string;
  level: MatchLevel;
  category: "technical" | "tool" | "framework" | "soft" | "domain" | "certification";
  /** True if the skill exists in the CV but is buried/under-emphasized rather than absent. */
  underHighlighted?: boolean;
}

export interface ScoreBreakdown {
  keywords: number; // 0-100
  skills: number; // 0-100
  experience: number; // 0-100
  education: number; // 0-100
}

export interface SectionSuggestion {
  section: "summary" | "skills" | "experience" | "projects" | "education" | "certifications";
  currentAssessment: string;
  suggestions: string[];
}

export interface RewrittenBullet {
  id: string;
  original: string;
  rewritten: string;
  section: string;
  /** Which JD keywords were naturally worked in, if any. */
  keywordsIncorporated: string[];
  rationale: string;
}

/** A skill the JD wants but the CV gives no evidence the candidate has — never added to the CV. */
export interface GenuineSkillGap {
  skill: string;
  whyItMatters: string;
  learningRecommendation: string;
}

export interface AnalysisResult {
  overallAtsScore: number; // 0-100
  scoreBreakdown: ScoreBreakdown;
  matchedKeywords: KeywordMatch[];
  missingKeywords: KeywordMatch[];
  partialMatches: KeywordMatch[];
  recommendedKeywords: KeywordMatch[];
  matchedSkills: SkillMatch[];
  missingSkills: SkillMatch[];
  strengths: string[];
  improvementAreas: string[];
  requirementsNotDemonstrated: string[];
  sectionSuggestions: SectionSuggestion[];
  rewrittenBullets: RewrittenBullet[];
  recommendedSkillOrder: string[];
  genuineSkillGaps: GenuineSkillGap[];
  optimizedSummary: string;
  optimizedCv: string;
  finalRecommendations: string[];
  explanations: { topic: string; explanation: string }[];
  /** Disclaimer always attached — never omitted by the client. */
  disclaimer: string;
  /** Populated by post-processing validation; empty array means no factual-accuracy flags raised. */
  validationWarnings: string[];
}

export interface AnalyzeRequest {
  cvText: string;
  jdText: string;
  jobTitle?: string;
  company?: string;
  sourceUrl?: string;
}

export interface RewriteBulletRequest {
  cvText: string;
  jdText: string;
  bulletText: string;
  section: string;
}

export interface AIProviderResponse<T> {
  data: T;
  raw: string;
  model: string;
  usage?: { inputTokens: number; outputTokens: number };
}
