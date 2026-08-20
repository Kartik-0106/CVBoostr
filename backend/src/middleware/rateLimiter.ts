import rateLimit from "express-rate-limit";
import { env } from "../config/env";

/** Applied to AI-cost-incurring routes; keyed by authenticated user id when available. */
export const aiRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req as any).userId ?? req.ip,
  message: { error: "Rate limit exceeded. Please wait before making more requests." },
});
