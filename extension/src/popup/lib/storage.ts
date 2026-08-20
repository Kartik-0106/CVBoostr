/** Thin wrapper around chrome.storage.local — all data here is LOCAL to the browser, never
 * synced, and only the raw CV/JD text + last result is cached (nothing sent anywhere except
 * to the user's own configured backend for analysis). */

interface CachedState {
  cvText?: string;
  cvFileName?: string;
  jdText?: string;
  jdMeta?: { jobTitle: string; company: string; sourceUrl: string; platform: string };
  lastAnalysisId?: string;
}

const KEY = "cv_optimizer_state";

export async function loadCachedState(): Promise<CachedState> {
  const result = await chrome.storage.local.get(KEY);
  return result[KEY] ?? {};
}

export async function saveCachedState(patch: Partial<CachedState>): Promise<void> {
  const current = await loadCachedState();
  await chrome.storage.local.set({ [KEY]: { ...current, ...patch } });
}

export async function clearCachedState(): Promise<void> {
  await chrome.storage.local.remove(KEY);
}
