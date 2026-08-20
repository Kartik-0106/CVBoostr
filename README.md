# CV Optimizer — AI-Powered Chrome Extension

A production-ready Chrome Extension (Manifest V3) that helps users tailor their CV/resume to a
specific job description while guaranteeing **factual accuracy** — the AI is only allowed to
reorganize, clarify, and better highlight information that already exists in the user's CV. It
never invents skills, employers, titles, dates, or metrics.

## Monorepo layout

```
cv-optimizer-extension/
├── extension/     Chrome Extension (Manifest V3) — React + TypeScript + Tailwind
├── backend/       API server — Node.js + TypeScript + Express
├── supabase/      Database schema (Postgres) + RLS policies
└── docs/          Architecture notes
```

## Why a backend at all?

The extension **never** talks to the Claude/OpenAI API directly and never holds an API key.
Every AI call, and every privileged Supabase write, is proxied through the backend so the key
can't be extracted from the extension bundle (which is fully inspectable by anyone who installs
it). See `docs/ARCHITECTURE.md`.

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env      # fill in ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev                # http://localhost:8787
```

### 2. Supabase

Run `supabase/schema.sql` against a new Supabase project (SQL editor, or `supabase db push`).
Enable email auth (or magic link) in Auth settings.

### 3. Extension

```bash
cd extension
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:8787, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run build               # outputs to extension/dist
```

Then in Chrome: `chrome://extensions` → enable **Developer mode** → **Load unpacked** →
select `extension/dist`.

### 4. Use it

Open a job posting on LinkedIn / Indeed / Glassdoor / Bayt / GulfTalent (or any career page),
click the extension icon. It auto-extracts the JD from the page (or paste it manually), upload
your CV, hit **Analyze**, review your ATS score and gap analysis, then **Optimize CV** and
export.

## Core guarantees (enforced in prompts + post-processing)

1. Nothing is added to the CV that isn't already true of the candidate.
2. Genuine skill gaps are labeled as **learning recommendations**, never inserted into the CV.
3. The ATS score is explicitly presented as an *estimate*, not a guarantee of ATS pass-through.
4. All metrics/numbers in rewritten bullets must already exist in the source CV.

See `backend/src/services/ai/prompts.ts` for the system prompts that encode these rules, and
`backend/src/services/analysis/schema.ts` for the structural validation that rejects any AI
output that violates them (e.g. a rewritten bullet containing a number not present in the
original CV text raises a validation flag).
