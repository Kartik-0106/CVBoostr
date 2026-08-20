import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * The Supabase ANON key is safe to ship in the extension bundle by design — it only allows
 * what Row Level Security policies permit (see supabase/schema.sql), never privileged access.
 * The SERVICE ROLE key stays server-side only (backend/.env), never here.
 */
export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    storage: {
      getItem: async (key) => (await chrome.storage.local.get(key))[key] ?? null,
      setItem: async (key, value) => chrome.storage.local.set({ [key]: value }),
      removeItem: async (key) => chrome.storage.local.remove(key),
    },
  },
});
