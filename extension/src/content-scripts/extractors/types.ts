export interface ExtractedJD {
  jobTitle: string;
  company: string;
  jdText: string;
  sourceUrl: string;
  platform: string;
}

export type Extractor = () => ExtractedJD | null;

export function cleanText(s: string | null | undefined): string {
  return (s ?? "").replace(/\s+/g, " ").trim();
}

export function textOf(selector: string, root: ParentNode = document): string {
  return cleanText(root.querySelector(selector)?.textContent);
}
