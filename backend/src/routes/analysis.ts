import { Router } from "express";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { aiRateLimiter } from "../middleware/rateLimiter";
import { analyzeRequestSchema, rewriteBulletSchema } from "../utils/validators";
import { runFullAnalysis, rewriteSingleBullet } from "../services/analysis/analysisService";
import { supabaseAdmin } from "../config/supabase";
import { logger } from "../utils/logger";

export const analysisRouter = Router();

analysisRouter.use(requireAuth, aiRateLimiter);

/** Full CV-vs-JD analysis + optimized CV generation. */
analysisRouter.post("/analyze", async (req: AuthedRequest, res, next) => {
  try {
    const body = analyzeRequestSchema.parse(req.body);
    const result = await runFullAnalysis(body);

    // Best-effort persistence of analysis history — never blocks the response to the user.
    if (supabaseAdmin && req.userId) {
      supabaseAdmin
        .from("analyses")
        .insert({
          user_id: req.userId,
          job_title: body.jobTitle ?? null,
          company: body.company ?? null,
          source_url: body.sourceUrl ?? null,
          overall_ats_score: result.overallAtsScore,
          result,
        })
        .then(({ error }) => {
          if (error) logger.warn("Failed to persist analysis", { error: error.message });
        });
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

/** Rewrite a single bullet in isolation (used by the "Rewrite with AI" per-bullet action). */
analysisRouter.post("/rewrite-bullet", async (req: AuthedRequest, res, next) => {
  try {
    const body = rewriteBulletSchema.parse(req.body);
    const result = await rewriteSingleBullet(body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/** List the authenticated user's past analyses (dashboard history view). */
analysisRouter.get("/history", async (req: AuthedRequest, res, next) => {
  try {
    if (!supabaseAdmin) return res.json({ analyses: [] });
    const { data, error } = await supabaseAdmin
      .from("analyses")
      .select("id, job_title, company, overall_ats_score, created_at")
      .eq("user_id", req.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    res.json({ analyses: data });
  } catch (err) {
    next(err);
  }
});
