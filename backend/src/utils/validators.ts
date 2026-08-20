import { z } from "zod";

export const analyzeRequestSchema = z.object({
  cvText: z.string().min(50, "CV text looks too short to analyze — please check the upload."),
  jdText: z.string().min(50, "Job description text looks too short to analyze."),
  jobTitle: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  sourceUrl: z.string().url().optional(),
});

export const rewriteBulletSchema = z.object({
  cvText: z.string().min(50),
  jdText: z.string().min(50),
  bulletText: z.string().min(3).max(600),
  section: z.string().min(1).max(50),
});

export const optimizeCvSchema = z.object({
  cvText: z.string().min(50),
  jdText: z.string().min(50),
  /** Optional: previously computed analysis, so we don't re-derive keyword matches twice. */
  analysisId: z.string().uuid().optional(),
});
