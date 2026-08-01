# Astra — Academic OS

Astra is an AI-powered **Academic Operating System**: an intelligent second
brain that helps students plan, learn, grow, and apply to college. The goal is
for a student to replace 10–15 separate apps with Astra while feeling _less_
stressed and _more_ supported.

This repository is the web client. It is being built in phases (see
[Roadmap](#roadmap)); **Phase 1 — the app shell, design system, and dashboard —
is live.**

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
| Planned    | Supabase (auth + Postgres), Anthropic API (AI)  |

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
│   ├── layout/   AppLayout · Sidebar · TopBar · StatusBar · AiDock
│   └── ui/       Card · Button · Badge · ProgressRing · TrendChart
├── data/
│   ├── types.ts  domain model (mirrors the eventual Supabase schema)
│   ├── mock.ts   realistic demo data, anchored to "now"
│   └── store.ts  useData() + pure selectors (priority score, GPA, grade math)
├── lib/          nav · theme · format · utils(cn)
├── pages/        Dashboard (built) · Placeholder + previews (roadmap stubs)
├── App.tsx       router
├── main.tsx      entry
└── styles.css    design tokens + component layer
```

**The data seam.** Every screen reads through `useData()` and the pure
selectors in `src/data/store.ts`. Today they return an in-memory mock; when
Supabase lands, that one module starts returning live rows with the same shapes
and no screen changes. Selectors (priority scoring, weighted/unweighted GPA,
percent→letter) are pure so they can move to the server or be memoized freely.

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
2. Classes + Grade Calculator + GPA tracker (Supabase persistence)
3. Assignments + Calendar + AI Planner
4. AI Assistant / Tutor with full app context (Anthropic API)
5. Syllabus Parser + Notes + Study Mode + Study Methods
6. Reading Mode, Essay Studio, Research Assistant, Knowledge Graph, OCR
7. Journal, Habits, Brain Dump, Resource Library, Analytics, Gamification
8. College OS (Command Center, Story Vault, Activities, Resume, Portfolio, …)
9. Integrations, onboarding polish, accessibility pass, monetization flags

Nav items past Phase 1 show a roadmap badge and render a preview of what's
coming, so the shell already reads as a whole product.
