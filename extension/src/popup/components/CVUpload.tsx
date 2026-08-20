import { ChangeEvent, useRef, useState } from "react";
import { useCVParser } from "../hooks/useCVParser";

interface Props {
  cvText: string;
  fileName?: string;
  onChange: (text: string, fileName?: string) => void;
}

export function CVUpload({ cvText, fileName, onChange }: Props) {
  const { parseFile, parsing, error } = useCVParser();
  const [mode, setMode] = useState<"upload" | "paste">(cvText ? "paste" : "upload");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await parseFile(file);
    if (text) onChange(text, file.name);
  }

  return (
    <div className="rounded-xl2 border border-ink-100 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink-900">Your CV</h3>
        <div className="flex gap-1 rounded-full bg-ink-100 p-0.5 text-[11px]">
          <button
            onClick={() => setMode("upload")}
            className={`rounded-full px-2.5 py-1 font-medium ${mode === "upload" ? "bg-white shadow-sm text-ink-900" : "text-ink-500"}`}
          >
            Upload
          </button>
          <button
            onClick={() => setMode("paste")}
            className={`rounded-full px-2.5 py-1 font-medium ${mode === "paste" ? "bg-white shadow-sm text-ink-900" : "text-ink-500"}`}
          >
            Paste text
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <button
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-1 rounded-xl2 border-2 border-dashed border-brand-200 bg-brand-50 py-6 text-center hover:bg-brand-100"
        >
          <input ref={inputRef} type="file" accept=".pdf,.docx" className="hidden" onChange={handleFile} />
          {parsing ? (
            <span className="text-xs font-medium text-brand-700">Reading your file...</span>
          ) : fileName ? (
            <>
              <span className="text-xs font-semibold text-brand-700">{fileName}</span>
              <span className="text-[11px] text-ink-500">Click to replace</span>
            </>
          ) : (
            <>
              <span className="text-xs font-semibold text-brand-700">Click to upload PDF or DOCX</span>
              <span className="text-[11px] text-ink-500">Parsed locally in your browser</span>
            </>
          )}
        </button>
      ) : (
        <textarea
          value={cvText}
          onChange={(e) => onChange(e.target.value, undefined)}
          placeholder="Paste your CV text here..."
          rows={6}
          className="w-full resize-none rounded-xl2 border border-ink-100 bg-ink-100/30 p-3 text-xs leading-relaxed text-ink-900 placeholder:text-ink-300 focus:border-brand-400"
        />
      )}

      {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}
      {cvText && !error && (
        <p className="mt-2 text-[11px] text-ink-500">{cvText.length.toLocaleString()} characters loaded</p>
      )}
    </div>
  );
}
