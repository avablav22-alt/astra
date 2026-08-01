# Astra — Academic OS

Astra is an AI-powered **Academic Operating System**: an intelligent second
brain that helps students plan, learn, grow, and apply to college. The goal is
for a student to replace 10–15 separate apps with Astra while feeling _less_
stressed and _more_ supported.

This repository is the web client. **All nine build phases are live** (see
[Roadmap](#roadmap)) — from the academic core through the College OS,
onboarding, accessibility, and monetization flags — running on a
local-persistence data layer that swaps to Supabase later without UI changes,
with every AI/heuristic feature behind a seam ready for the Anthropic API.

## Stack

| Piece      | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | React 19 + TypeScript (client-side SPA)         |
| Build      | Vite 8                                          |
| Routing    | React Router 7 (`src/App.tsx`)                  |
| Styling    | Tailwind CSS v4, tokens in `src/styles.css`     |
| Icons      | lucide-react                                    |
| Variants   | class-variance-authority                        |
| Type       | Inter (Google Fonts)                            |
| AI         | Anthropic API via `api/ai.ts` (Vercel, key server-side) |
| Hosting    | Vercel (SPA + serverless `/api/ai`)             |
| Planned    | Supabase (auth + Postgres) for cross-device sync |

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # type-check + production build
npm run preview    # serve the production build
npm run typecheck  # tsc --noEmit
```

## Deploy it (turn on the real AI)

Astra runs perfectly with **no setup** — the built-in offline mentor always
answers. To switch on real Claude, deploy to [Vercel](https://vercel.com) and
give it your Anthropic key. It's five clicks:

1. Push this repo to GitHub (already done if you're reading this there).
2. At **vercel.com** → **Add New… → Project** → import this repo. Framework
   preset **Vite** is detected automatically. Click **Deploy**.
3. In the project, open **Settings → Environment Variables** and add one secret:

   | Name | Value |
   | --- | --- |
   | `ANTHROPIC_API_KEY` | your key from [console.anthropic.com](https://console.anthropic.com) (starts with `sk-ant-`) |

   *(Optional)* add `ANTHROPIC_MODEL` = `claude-sonnet-5` to use a cheaper model
   than the default `claude-opus-5`.
4. **Redeploy** (Deployments → ⋯ → Redeploy) so the key takes effect.
5. Open your `*.vercel.app` URL. Ask Astra anything — you're talking to Claude.

> 🔑 **Your key is a password.** It goes **only** in that Vercel box — never in
> the code, never in a file you commit, never pasted into a chat. Only Astra's
> server (`api/ai.ts`) ever reads it; the browser never sees it. If a key is
> ever exposed, revoke it at console.anthropic.com and make a new one.

If the key is missing or the AI service hiccups, Astra silently falls back to
the offline mentor — it never shows an error to the student.

## Accounts + cloud sync (optional)

Out of the box, a student's data lives in their browser (`localStorage`) — real
and persistent, but single-device. To add **login + cross-device sync** so the
same account works on phone and laptop, connect a free
[Supabase](https://supabase.com) project:

1. Create a project at **supabase.com** (free tier is plenty).
2. Open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql), and **Run**. That creates the
   `astra_state` table and its Row Level Security policies.
3. In Supabase **Settings → API**, copy the **Project URL** and the **anon
   public** key.
4. In Vercel **Settings → Environment Variables**, add both (they're public and
   safe in the browser — RLS restricts each user to their own row):

   | Name | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | `https://YOUR-PROJECT.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | the long `anon public` key |
5. **Redeploy.**

Now the app shows a sign-in / sign-up screen, and every change syncs to the
cloud. **How it works:** the in-memory store stays the instant, offline-first
source of truth the UI reads from; each change is mirrored to Supabase as one
JSON document per user (`astra_state`, keyed by `user_id`). On sign-in the
document is pulled down; last write wins across a user's own devices. Leave the
two env vars unset and Astra stays in local-only mode — no code changes needed
either way (`src/data/supabase.ts` returns `null`, and `cloudEnabled` is false).

## Design system

The whole visual language lives at the top of **`src/styles.css`**. Raw values
are defined once on `:root` (light) and `.dark` (dark) in **OKLCH**, then
surfaced to Tailwind through `@theme inline` as _semantic_ tokens only —
`bg-surface`, `text-muted-foreground`, `border-border`, `bg-primary-soft`, and
so on. Components never reference a palette value directly, so theming is a
one-file change.

- **Palette** — deep indigo (primary), electric blue (accent), soft lavender,
  warm-white background, charcoal dark mode; emerald / amber / soft-red status.
- **Motion** — cards lift, buttons compress, charts draw themselves in. Every
  animation honors `prefers-reduced-motion` (and a `.reduce-motion` opt-in class
  for the future Settings toggle).
- **Utilities** — `.card` / `.card-hover`, `.btn-*`, `.pill`, `.glass`,
  `.aurora`, `.nav-item`, `.skeleton`, `.text-gradient`, `.stagger`.

Dark mode is a `.dark` class on `<html>`, applied before first paint by an
inline script in `index.html` (no flash) and toggled via `src/lib/theme.ts`.

## Architecture

```
src/
├── components/
│   ├── layout/     AppLayout · Sidebar · TopBar · StatusBar · AiDock
│   ├── classes/    ClassDialog · GradeItemDialog · FinalCalculator
│   ├── assignments/AssignmentDialog
│   ├── calendar/   MonthView · WeekView · PlannerDialog
│   ├── ai/         ChatThread · Composer
│   ├── study/      FocusTimer · FlashcardSession · StudyMaterialsDialog
│   └── ui/         Card · Button · Badge · Input · Dialog · ProgressRing · TrendChart
├── ai/           types · context · localMentor · provider · chatStore · MessageCards
├── study/        generate (notes → materials) · syllabus (parser) · methods
├── data/
│   ├── types.ts  domain model (mirrors the eventual Supabase schema)
│   ├── mock.ts   realistic seed data, anchored to "now"
│   └── store.ts  reactive persistent store: useData()/useDb() · actions · selectors
├── lib/          nav · theme · format · calendar · utils(cn, colorVar)
├── pages/        Dashboard · Classes · ClassDetail · Grades · Assignments · Calendar · AI · Study · Placeholder
│   └── workspace/ WorkspaceLayout · NotesHome · ReadingMode · EssayStudio · ResearchAssistant · KnowledgeGraph · Ocr
├── App.tsx       router
├── main.tsx      entry
└── styles.css    design tokens + component layer
```

**The data seam.** Every screen reads through `useData()` / `useDb()` and
mutates through `actions.*` in `src/data/store.ts`. Today it's a small reactive
store (`useSyncExternalStore`) persisted to `localStorage`; when Supabase lands,
that one module starts returning live rows with the same shapes and no screen
changes. Selectors are pure so they can move to the server or be memoized.

**Grades are derived, never stored.** A `Class` holds no grade — its percentage
and letter are computed from `GradeItem` entries and category weights
(`classPercent`, `classLetter`). A category's average is `sum(earned) /
sum(possible)`; the class grade is the weight-normalized blend of the categories
that have entries. This makes the **Grade Calculator** (per-class breakdown with
editable weights, add/edit/delete grades) and the **"what do I need on the
final?"** solver (`neededOnFinal`) real, live math rather than static numbers.

> The student's own data (classes, categories, grades, assignments, events,
> profile) persists to `localStorage`; seed data is anchored to the current
> date on first load so the app looks live out of the box. Reset anytime with
> `localStorage.removeItem('astra-db-v1')` (or `actions.reset()`).

**The AI Planner** (`planStudySessions`) is a deterministic scheduler, not an
LLM call: it ranks open work by the same priority model the dashboard uses,
then packs 50-minute focus blocks (with breaks) into the time you have and
writes them back as study events. "I have 3 hours" → the smartest plan for them.

**The assistant** (`src/ai/`) is designed to *think*, not just answer, so a
reply can carry structured cards — a study plan, live grade math, a ranked
to-do list — beside its prose. The engine is pluggable behind one interface
(`AiProvider`):

- **`localProvider`** (default) is an offline, context-aware mentor. It reads
  the full app picture (`buildContext`) and maps intents to real computations:
  "I have 3 hours" → a plan; "I'm overwhelmed" → reassurance + priorities; "what
  do I need on my Calc final to keep a B+?" → `neededOnFinal` math. No key, no
  network — it always works.
- **`anthropicProvider`** calls real Claude through a server route
  (`VITE_ASTRA_AI_ENDPOINT` → `/api/ai`) that holds the API key — the key never
  reaches the browser. `contextSummary(db)` is the system brief it sends. In
  production (`.env.production`) that env var is set, so `getProvider()` selects
  it automatically; locally, the offline mentor stays the default. Claude's
  prose is merged with the local engine's structured cards, and any
  network/server error falls back to the local mentor — the assistant always
  answers. The server side is **`api/ai.ts`** (a Vercel serverless function
  using the `@anthropic-ai/sdk`, default model `claude-opus-5`).

The conversation lives in its own persisted store (`chatStore`), shared by the
full **/ai** page and the global **Ask Astra** dock.

**The study loop** (`src/study/`) is also heuristic-and-offline, with the same
"upgrade to Anthropic later" seam. `generate.ts` mines "Term: definition" and
"X is Y" patterns to turn any note into flashcards, a summary, a vocab list, and
quiz questions; saved decks feed a spaced-repetition session (SM-2-lite
scheduling in the store's `reviewCard`) alongside a Forest-style Pomodoro timer
and a study-methods library. `syllabus.ts` parses pasted syllabus text into a
class + weighted categories + dated items, shown on a review screen before the
class is created.

## The dashboard

The dashboard answers one question — _"here's what matters most today"_:

- an **AI insight** banner (the single highest-impact thing to do now),
- **priority-ranked assignments** scored by `due date × grade weight × effort`,
- **today's schedule** as a timeline of classes + study blocks,
- a self-drawing **GPA trend** chart, and
- animated **per-class grade rings**.

## Roadmap

Built in phases, each working before the next begins:

1. **App shell + design system + dashboard** ← _live_
2. **Classes + Grade Calculator + GPA tracker** ← _live (local persistence; Supabase later)_
3. **Assignments + Calendar + AI Planner** ← _live_
4. **AI Assistant / Tutor with full app context** ← _live (local mentor; Anthropic-ready)_
5. **Syllabus Parser + Notes + Study Mode + Study Methods** ← _live_
6. **Reading Mode, Essay Studio, Research Assistant, Knowledge Graph, OCR** ← _live (Workspace tabs under Notes)_
7. **Journal, Habits, Brain Dump, Resource Library, Analytics, Gamification** ← _live (tabs under Analytics)_
8. **College OS: Command Center, Match, Scholarships, Activities, Story Vault, Growth, Interview, Resume, Portfolio** ← _live_
9. **Integrations, onboarding, accessibility, monetization flags** ← _live_

All twelve nav destinations are built. Preferences (theme, AI tone/help level,
integration toggles, reduced-motion + high-contrast a11y, plan/feature flags,
data reset) live in `src/lib/prefs.ts`; a first-run **onboarding** flow
(`src/pages/Onboarding.tsx`, gated on `prefs.onboarded`) collects the student's
profile, classes, and AI preferences. Integrations are OAuth stubs and nothing
is paywalled — the monetization architecture (`FEATURES`, `hasFeature`) is in
place for when it's switched on.
