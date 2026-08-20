import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/**
 * Service-role client — full DB access, server-side ONLY. Never send this key to the
 * extension. Row Level Security is still enabled on every table (see supabase/schema.sql);
 * this client is used deliberately for privileged operations (e.g. writing analysis history
 * on the user's behalf after verifying their JWT).
 */
export const supabaseAdmin = env.supabaseUrl && env.supabaseServiceRoleKey
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;
