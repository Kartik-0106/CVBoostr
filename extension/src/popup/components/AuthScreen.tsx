import { FormEvent, useState } from "react";
import { useAuth } from "../hooks/useAuth";

export function AuthScreen() {
  const { signInWithPassword, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      if (mode === "signin") {
        await signInWithPassword(email, password);
      } else {
        await signUp(email, password);
        setMessage("Check your inbox to confirm your email, then sign in.");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[560px] flex-col justify-center p-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">CV Optimizer</h1>
      <p className="mt-1 text-xs text-ink-500">
        Sign in to analyze your CV against any job description with an AI that never invents your experience.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <div>
          <label className="text-[11px] font-medium text-ink-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2 text-sm focus:border-brand-400"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium text-ink-700">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2 text-sm focus:border-brand-400"
          />
        </div>

        {error && <p className="text-xs text-rose-500">{error}</p>}
        {message && <p className="text-xs text-brand-600">{message}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand-500 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <button
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="mt-3 text-center text-xs font-medium text-brand-700 hover:underline"
      >
        {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
