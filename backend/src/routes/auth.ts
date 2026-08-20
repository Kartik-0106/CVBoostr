import { Router } from "express";
import { supabaseAdmin } from "../config/supabase";
import { ApiError } from "../middleware/errorHandler";
import { requireAuth, AuthedRequest } from "../middleware/auth";

export const authRouter = Router();

/**
 * Thin proxy endpoints kept minimal — most auth (sign up, sign in, session refresh) happens
 * directly between the extension and Supabase Auth using the public anon key, which is safe to
 * ship client-side by design. This route exists for server-side-only auth actions, e.g.
 * account deletion, which must use the service role key.
 */
authRouter.delete("/account", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.userId;
    if (!userId) throw new ApiError(401, "Missing authenticated user");
    if (!supabaseAdmin) throw new ApiError(500, "Supabase not configured");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw new ApiError(500, error.message);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});
