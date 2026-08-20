# Architecture

## Why a backend, not direct-from-extension AI calls

A Chrome extension bundle is fully downloadable and inspectable by anyone who installs it —
`chrome://extensions` → "Inspect views" exposes every string in the bundle, including any API
key baked in at build time. So:

- The extension **never** holds an `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`.
- Every AI call goes `popup → backend (authenticated) → Claude/OpenAI API`.
- The backend authenticates the caller via a Supabase-issued JWT (`Authorization: Bearer ...`)
  before doing anything that costs money, and rate-limits per user.
- The Supabase **anon** key is safe to ship in the extension — it's public by design and only
  grants what Row Level Security policies allow. The **service role** key never leaves the
  backend.

```
┌─────────────────────────┐        HTTPS + JWT        ┌──────────────────────────┐
│ Chrome Extension         │ ─────────────────────────▶ │ Backend (Express/TS)    │
│  - popup (React)         │                             │  - verifies JWT         │
│  - content scripts (JD)  │ ◀───────────────────────── │  - calls Claude/OpenAI  │
│  - background worker     │        JSON response        │  - validates output    │
└─────────────────────────┘                             │  - writes history       │
        │  Supabase anon key (public)                    └──────────┬───────────┘
        ▼                                                            │ service role key
┌─────────────────────────┐                                          ▼
│ Supabase Auth            │◀─────────────────────────── ┌──────────────────────────┐
│ (sign up / sign in)      │                              │ Supabase Postgres (RLS)  │
└─────────────────────────┘                              └──────────────────────────┘
```

## Data flow for one analysis run

1. User opens a job posting → clicks the extension icon.
2. Popup asks the content script (for known platforms) or the background worker via
   `chrome.scripting.executeScript` + `activeTab` (for arbitrary career pages) to extract the
   JD text from the page. Nothing is read from the page unless the user takes this action.
3. User uploads/pastes a CV. PDF/DOCX parsing happens **client-side** first (PDF.js / Mammoth.js)
   for instant feedback; the backend also exposes `/api/cv/parse` as a fallback path.
4. Popup calls `POST /api/analysis/analyze` with `{ cvText, jdText, jobTitle?, company? }` and
   the user's Supabase access token.
5. Backend runs two model calls (see `backend/src/services/analysis/analysisService.ts`):
   - **Analyze**: scoring, keyword/skill matching, gap analysis, section suggestions.
   - **Optimize**: rewritten summary, reordered/rewritten bullets, full optimized CV text.
6. Backend runs `validateFactualAccuracy()` — a heuristic post-check that flags any number
   appearing in AI-rewritten text that wasn't present anywhere in the original CV. Flags are
   returned to the client as `validationWarnings`, never silently dropped.
7. Backend best-effort persists the analysis to `public.analyses` (Supabase) for the user's
   history, and returns the full `AnalysisResult` JSON to the popup.
8. Popup renders the six tabs (Overview, Keywords, Skills, Experience, Suggestions, Optimized
   CV) from that single response — no further AI calls needed except optional per-bullet
   "Rewrite with AI" actions (`POST /api/analysis/rewrite-bullet`).

## Swapping the AI provider

`backend/src/services/ai/AIProvider.ts` defines a minimal interface (`complete({system, user})
→ {text}`). `ClaudeProvider` and `OpenAIProvider` both implement it; `AIServiceFactory.ts`
picks one based on `AI_PROVIDER` in `.env`. Nothing else in the codebase imports either SDK
directly — analysis logic only depends on the interface.

## Factual-accuracy enforcement (defense in depth)

1. **Prompting**: `FACTUAL_ACCURACY_RULES` in `prompts.ts` is injected into every system prompt
   that can produce CV content, and repeats the "never invent" constraints close to each
   instruction that could otherwise tempt a violation.
2. **Structural separation**: the model is asked to explicitly separate `missingSkills` /
   `requirementsNotDemonstrated` (facts about the gap) from `genuineSkillGaps` (framed as
   learning recommendations) — the schema itself makes it awkward for the model to blend "add
   this to your CV" with "you don't have this yet."
3. **Post-hoc validation**: `validateFactualAccuracy()` catches the highest-signal failure mode
   (fabricated metrics) and surfaces warnings in the UI rather than silently trusting the model.
4. **UI transparency**: rewritten bullets are always shown with the original directly above
   (strikethrough) so the user can verify every change themselves before using it.

## Content script design (privacy)

- `manifest.json` declares `content_scripts` only for the named job boards (LinkedIn, Indeed,
  Glassdoor, Bayt, GulfTalent) — these scripts sit idle and only extract data when the popup
  sends an explicit `EXTRACT_JD` message.
- For arbitrary company career pages, the extension does **not** request a broad `<all_urls>`
  host permission. Instead it uses `activeTab` (granted only for the tab the user is looking at
  when they click the extension icon) plus `chrome.scripting.executeScript` to run a one-shot
  extraction function, triggered only by an explicit "Extract from this tab" click.
- No background polling, no persistent page scraping.
