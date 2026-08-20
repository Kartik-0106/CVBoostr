/** Mirrors backend/src/types/index.ts — kept in sync manually (see root README). */

export type MatchLevel = "matched" | "partial" | "missing" | "recommended";

export interface KeywordMatch {
  keyword: string;
  level: MatchLevel;
  jdRelevance: "high" | "medium" | "low";
  foundIn?: string;
}

export interface SkillMatch {
  skill: string;
  level: MatchLevel;
  category: "technical" | "tool" | "framework" | "soft" | "domain" | "certification";
  underHighlighted?: boolean;
}

export interface ScoreBreakdown {
  keywords: number;
  skills: number;
  experience: number;
  education: number;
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
  keywordsIncorporated: string[];
  rationale: string;
}

export interface GenuineSkillGap {
  skill: string;
  whyItMatters: string;
  learningRecommendation: string;
}

export interface AnalysisResult {
  overallAtsScore: number;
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
  disclaimer: string;
  validationWarnings: string[];
}

export interface ExtractedJD {
  jobTitle: string;
  company: string;
  jdText: string;
  sourceUrl: string;
  platform: string;
}

export type TabId = "overview" | "keywords" | "skills" | "experience" | "suggestions" | "optimized";
