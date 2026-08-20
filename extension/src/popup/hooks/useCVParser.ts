import { useCallback, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
// Vite serves the worker as a URL asset; @crxjs bundles it into the extension.
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = "";
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    text += content.items.map((item: any) => ("str" in item ? item.str : "")).join(" ") + "\n\n";
  }
  return text.trim();
}

async function extractDocxText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value.trim();
}

/** Client-side CV text extraction — instant, no upload needed just to preview/edit the text
 * before running an analysis (the text itself is only sent to the backend when the user hits
 * "Analyze"). */
export function useCVParser() {
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseFile = useCallback(async (file: File): Promise<string | null> => {
    setParsing(true);
    setError(null);
    try {
      let text: string;
      if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        text = await extractPdfText(file);
      } else if (
        file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        file.name.toLowerCase().endsWith(".docx")
      ) {
        text = await extractDocxText(file);
      } else {
        throw new Error("Unsupported file type. Please upload a PDF or DOCX file.");
      }

      if (!text || text.length < 30) {
        throw new Error("Couldn't find readable text in this file. It may be a scanned image — try pasting your CV text instead.");
      }
      return text;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setParsing(false);
    }
  }, []);

  return { parseFile, parsing, error };
}
