import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export interface AuthedRequest extends Request {
  userId?: string;
  userEmail?: string;
}

/**
 * Verifies the Supabase-issued JWT sent by the extension in the Authorization header.
 * Anonymous/unauthenticated use is intentionally NOT allowed for AI endpoints — every AI
 * call costs money and must be attributable to a rate-limited account.
 */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing bearer token" });
  }
  const token = header.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, env.supabaseJwtSecret) as jwt.JwtPayload;
    req.userId = payload.sub;
    req.userEmail = typeof payload.email === "string" ? payload.email : undefined;
    if (!req.userId) throw new Error("Token missing subject claim");
    next();
  } catch (err) {
    logger.warn("Auth token verification failed", { error: (err as Error).message });
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
