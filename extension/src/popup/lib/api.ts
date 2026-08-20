import { supabase } from "./supabaseClient";
import { AnalysisResult } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new ApiError(401, "You need to sign in before analyzing a CV.");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${token}`,
      ...(init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error ?? `Request failed (${response.status})`);
  }

  return response;
}

export async function analyzeCv(params: {
  cvText: string;
  jdText: string;
  jobTitle?: string;
  company?: string;
  sourceUrl?: string;
}): Promise<AnalysisResult> {
  const response = await authedFetch("/api/analysis/analyze", {
    method: "POST",
    body: JSON.stringify(params),
  });
  return response.json();
}

export async function rewriteBullet(params: {
  cvText: string;
  jdText: string;
  bulletText: string;
  section: string;
}) {
  const response = await authedFetch("/api/analysis/rewrite-bullet", {
    method: "POST",
    body: JSON.stringify(params),
  });
  return response.json();
}

export async function parseCvFile(file: File): Promise<{ text: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await authedFetch("/api/cv/parse", { method: "POST", body: formData });
  return response.json();
}

export { ApiError };
