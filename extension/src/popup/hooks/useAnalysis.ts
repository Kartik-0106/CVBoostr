import { useCallback, useState } from "react";
import { analyzeCv, ApiError } from "../lib/api";
import { AnalysisResult } from "../lib/types";

export function useAnalysis() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(
    async (params: { cvText: string; jdText: string; jobTitle?: string; company?: string; sourceUrl?: string }) => {
      setLoading(true);
      setError(null);
      try {
        const analysis = await analyzeCv(params);
        setResult(analysis);
        return analysis;
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Something went wrong while analyzing your CV. Please try again.";
        setError(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { result, loading, error, runAnalysis, setResult };
}
