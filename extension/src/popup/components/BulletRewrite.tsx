import { useState } from "react";
import { RewrittenBullet } from "../lib/types";
import { rewriteBullet } from "../lib/api";

interface Props {
  bullet: RewrittenBullet;
  cvText: string;
  jdText: string;
}

export function BulletRewriteCard({ bullet: initial, cvText, jdText }: Props) {
  const [bullet, setBullet] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleRewriteAgain() {
    setLoading(true);
    setError(null);
    try {
      const fresh = await rewriteBullet({
        cvText,
        jdText,
        bulletText: bullet.original,
        section: bullet.section,
      });
      setBullet((prev) => ({ ...prev, rewritten: fresh.rewritten, keywordsIncorporated: fresh.keywordsIncorporated, rationale: fresh.rationale }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(bullet.rewritten);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-3">
      <p className="text-[11px] text-ink-500 line-through decoration-ink-300">{bullet.original}</p>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-900">{bullet.rewritten}</p>

      {bullet.keywordsIncorporated.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {bullet.keywordsIncorporated.map((k) => (
            <span key={k} className="rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[10px] text-brand-700">
              {k}
            </span>
          ))}
        </div>
      )}

      <p className="mt-2 text-[10px] italic text-ink-500">{bullet.rationale}</p>

      {error && <p className="mt-1 text-[10px] text-rose-500">{error}</p>}

      <div className="mt-2 flex gap-2">
        <button
          onClick={handleRewriteAgain}
          disabled={loading}
          className="rounded-full border border-brand-200 px-2.5 py-1 text-[10px] font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-50"
        >
          {loading ? "Rewriting..." : "Rewrite with AI"}
        </button>
        <button
          onClick={handleCopy}
          className="rounded-full border border-ink-100 px-2.5 py-1 text-[10px] font-semibold text-ink-700 hover:bg-ink-100"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
