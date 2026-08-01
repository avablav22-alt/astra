# Astra — Academic OS

Astra is an AI-powered **Academic Operating System**: an intelligent second
brain that helps students plan, learn, grow, and apply to college. The goal is
for a student to replace 10–15 separate apps with Astra while feeling _less_
stressed and _more_ supported.

This repository is the web client. It is being built in phases (see
[Roadmap](#roadmap)). **Live now: Phase 1** (app shell, design system,
dashboard) and **Phase 2** (Classes, the flagship Grade Calculator, and the GPA
tracker — with local persistence).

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
│   ├── classes/  ClassDialog · GradeItemDialog · FinalCalculator
│   └── ui/       Card · Button · Badge · Input · Dialog · ProgressRing · TrendChart
├── data/
│   ├── types.ts  domain model (mirrors the eventual Supabase schema)
│   ├── mock.ts   realistic seed data, anchored to "now"
│   └── store.ts  reactive persistent store: useData()/useDb() · actions · selectors
├── lib/          nav · theme · format · utils(cn, colorVar)
├── pages/        Dashboard · Classes · ClassDetail · Grades · Placeholder + previews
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

> Only the student's own data (classes, categories, grades, profile) persists.
> The demo "feed" on the dashboard (today's schedule, sample assignments) stays
> anchored to the current date so the app always looks live. Clear it anytime
> with `localStorage.removeItem('astra-db-v1')` (or `actions.reset()`).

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
3. Assignments + Calendar + AI Planner
4. AI Assistant / Tutor with full app context (Anthropic API)
5. Syllabus Parser + Notes + Study Mode + Study Methods
6. Reading Mode, Essay Studio, Research Assistant, Knowledge Graph, OCR
7. Journal, Habits, Brain Dump, Resource Library, Analytics, Gamification
8. College OS (Command Center, Story Vault, Activities, Resume, Portfolio, …)
9. Integrations, onboarding polish, accessibility pass, monetization flags

Nav items past Phase 1 show a roadmap badge and render a preview of what's
coming, so the shell already reads as a whole product.
