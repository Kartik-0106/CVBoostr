import { useEffect, useState } from "react";
import { useAuth } from "./hooks/useAuth";
import { useAnalysis } from "./hooks/useAnalysis";
import { loadCachedState, saveCachedState } from "./lib/storage";
import { TabId } from "./lib/types";
import { AuthScreen } from "./components/AuthScreen";
import { CVUpload } from "./components/CVUpload";
import { JDInput } from "./components/JDInput";
import { Tabs } from "./components/Tabs";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { OverviewTab } from "./components/OverviewTab";
import { KeywordsTab } from "./components/KeywordsTab";
import { SkillsTab } from "./components/SkillsTab";
import { ExperienceTab } from "./components/ExperienceTab";
import { SuggestionsTab } from "./components/SuggestionsTab";
import { OptimizedCVTab } from "./components/OptimizedCVTab";

export default function App() {
  const { session, loading: authLoading, signOut } = useAuth();
  const { result, loading, error, runAnalysis, setResult } = useAnalysis();

  const [cvText, setCvText] = useState("");
  const [cvFileName, setCvFileName] = useState<string | undefined>();
  const [jdText, setJdText] = useState("");
  const [jobTitle, setJobTitle] = useState<string | undefined>();
  const [company, setCompany] = useState<string | undefined>();
  const [sourceUrl, setSourceUrl] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [hydrated, setHydrated] = useState(false);

  // Restore last session's inputs from local storage so closing the popup doesn't lose work.
  useEffect(() => {
    loadCachedState().then((cached) => {
      if (cached.cvText) setCvText(cached.cvText);
      if (cached.cvFileName) setCvFileName(cached.cvFileName);
      if (cached.jdText) setJdText(cached.jdText);
      if (cached.jdMeta) {
        setJobTitle(cached.jdMeta.jobTitle);
        setCompany(cached.jdMeta.company);
        setSourceUrl(cached.jdMeta.sourceUrl);
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveCachedState({
      cvText,
      cvFileName,
      jdText,
      jdMeta: { jobTitle: jobTitle ?? "", company: company ?? "", sourceUrl: sourceUrl ?? "", platform: "" },
    });
  }, [hydrated, cvText, cvFileName, jdText, jobTitle, company, sourceUrl]);

  if (authLoading || !hydrated) {
    return <LoadingState label="Loading..." />;
  }

  if (!session) {
    return <AuthScreen />;
  }

  const canAnalyze = cvText.trim().length > 50 && jdText.trim().length > 50 && !loading;

  async function handleAnalyze() {
    setActiveTab("overview");
    await runAnalysis({ cvText, jdText, jobTitle, company, sourceUrl });
  }

  return (
    <div className="flex min-h-[560px] flex-col">
      <header className="flex items-center justify-between border-b border-ink-100 bg-white px-4 py-3">
        <div>
          <h1 className="font-display text-base font-semibold text-ink-900">CV Optimizer</h1>
          <p className="text-[10px] text-ink-500">{session.user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          {result && (
            <button
              onClick={() => setResult(null)}
              className="rounded-full border border-ink-100 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-100"
            >
              New analysis
            </button>
          )}
          <button onClick={signOut} className="text-[11px] font-medium text-ink-500 hover:text-ink-900">
            Sign out
          </button>
        </div>
      </header>

      {!result ? (
        <div className="flex-1 space-y-3 p-4">
          <CVUpload cvText={cvText} fileName={cvFileName} onChange={(text, name) => { setCvText(text); setCvFileName(name); }} />
          <JDInput
            jdText={jdText}
            jobTitle={jobTitle}
            company={company}
            onChange={(text, meta) => {
              setJdText(text);
              if (meta?.jobTitle) setJobTitle(meta.jobTitle);
              if (meta?.company) setCompany(meta.company);
              if (meta?.sourceUrl) setSourceUrl(meta.sourceUrl);
            }}
          />

          {error && <ErrorState message={error} onRetry={handleAnalyze} />}

          <button
            onClick={handleAnalyze}
            disabled={!canAnalyze}
            className="w-full rounded-xl2 bg-brand-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? "Analyzing..." : "Analyze CV against this job"}
          </button>
          {loading && <LoadingState label="Comparing your CV to the job description..." />}
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          <Tabs active={activeTab} onChange={setActiveTab} />
          <div className="flex-1 overflow-y-auto">
            {activeTab === "overview" && <OverviewTab result={result} />}
            {activeTab === "keywords" && <KeywordsTab result={result} />}
            {activeTab === "skills" && <SkillsTab result={result} />}
            {activeTab === "experience" && <ExperienceTab result={result} cvText={cvText} jdText={jdText} />}
            {activeTab === "suggestions" && <SuggestionsTab result={result} />}
            {activeTab === "optimized" && <OptimizedCVTab result={result} originalCvText={cvText} />}
          </div>
        </div>
      )}
    </div>
  );
}
