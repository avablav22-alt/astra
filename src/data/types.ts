/**
 * ASTRA domain model.
 *
 * These types mirror the eventual Supabase schema (classes, grade_categories,
 * grades, assignments, events, …). Phase 1 fulfils them with an in-memory mock
 * store; later phases swap the store implementation for Supabase without the UI
 * changing. Keep these the single source of truth for shapes.
 */

export type ID = string

export type Term = 'Fall' | 'Spring' | 'Summer' | 'Winter'

export interface Student {
  id: ID
  name: string
  school: string
  gradeYear: number // 9–12 for HS, 13–16 for college
  gradeLabel: string // e.g. "11th grade"
  avatarInitials: string
  gpaGoal: number
  streakDays: number
  level: number
  xp: number
  xpToNext: number
}

/** A course the student is taking. Its grade is *derived* from grade entries
 *  and category weights (see store selectors), never stored directly. */
export interface Class {
  id: ID
  name: string
  code: string // e.g. "APUSH", "CALC BC"
  teacher: string
  room?: string
  colorIndex: number // 1–6, maps to --chart-N
  credits: number
  isAP: boolean
  trend: number // change vs last snapshot, in percentage points
  meetingDays: Weekday[]
  period?: string
}

export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

/** Weighted grade category within a class (Tests 40%, HW 20%, …). */
export interface GradeCategory {
  id: ID
  classId: ID
  name: string
  weight: number // 0–100, categories within a class sum to 100
}

/** A single graded item — the atoms the Grade Calculator works on.
 *  A category's average is sum(earned) / sum(possible); a class's grade is the
 *  weight-normalized blend of its categories that have entries. */
export interface GradeItem {
  id: ID
  classId: ID
  categoryId: ID
  name: string
  earned: number // points earned
  possible: number // points possible
  date: string // ISO
  /** A hypothetical "what-if" entry the student is trying out, not a real grade. */
  hypothetical?: boolean
}

export type AssignmentStatus = 'todo' | 'in_progress' | 'done' | 'graded'

export interface Assignment {
  id: ID
  classId: ID
  title: string
  categoryId?: ID
  dueDate: string // ISO
  status: AssignmentStatus
  estMinutes: number // effort estimate
  pointsPossible?: number
  pointsEarned?: number // present once graded
  weightHint?: 'low' | 'medium' | 'high' // impact on grade
}

export type EventKind = 'class' | 'assignment' | 'test' | 'study' | 'personal'

export interface CalendarEvent {
  id: ID
  title: string
  kind: EventKind
  classId?: ID
  start: string // ISO
  end: string // ISO
  location?: string
}

export interface AiInsight {
  id: ID
  tone: 'focus' | 'celebrate' | 'nudge' | 'plan'
  headline: string
  body: string
  action?: string
}

/** A note, optionally tied to a class. "Generate study materials" reads body. */
export interface Note {
  id: ID
  classId?: ID
  title: string
  body: string
  updatedAt: string // ISO
  pinned?: boolean
}

/** A spaced-repetition flashcard (SM-2-lite scheduling). */
export interface Flashcard {
  id: ID
  front: string
  back: string
  ease: number // ease factor, starts 2.5
  intervalDays: number // current interval
  due: string // ISO — when it's next due
  reps: number
}

export interface FlashcardDeck {
  id: ID
  classId?: ID
  title: string
  createdAt: string
  cards: Flashcard[]
}

/** A saved highlight within a reading. */
export interface Highlight {
  id: ID
  text: string
  note?: string
  colorIndex?: number
}

/** Reading Mode — a clean reader for an article/passage with highlights. */
export interface Reading {
  id: ID
  classId?: ID
  title: string
  source?: string
  content: string
  highlights: Highlight[]
  createdAt: string
}

/** Essay Studio — outline + draft the student writes; AI gives feedback. */
export interface Essay {
  id: ID
  classId?: ID
  title: string
  thesis: string
  outline: string[]
  body: string
  updatedAt: string
}

/** A daily journal entry — reflection, mood, wins. */
export interface JournalEntry {
  id: ID
  date: string // ISO (day)
  mood: number // 1–5
  text: string
  wins?: string[]
}

/** A habit tracked by day-completions. */
export interface Habit {
  id: ID
  name: string
  emoji: string
  colorIndex: number
  createdAt: string
  completions: string[] // ISO day strings (YYYY-MM-DD)
}

/** Brain Dump — instant capture the AI (or student) later sorts. */
export interface BrainDumpItem {
  id: ID
  text: string
  createdAt: string
  archived?: boolean
}

export type ResourceKind = 'link' | 'video' | 'article' | 'tool'

/** A curated resource, optionally per-class. */
export interface Resource {
  id: ID
  classId?: ID
  kind: ResourceKind
  title: string
  url: string
  note?: string
}

/* --- College OS ---------------------------------------------------------- */

export type CollegeTier = 'reach' | 'target' | 'safety'
export type AppStatus = 'considering' | 'in_progress' | 'submitted' | 'accepted' | 'rejected'

export interface College {
  id: ID
  name: string
  tier: CollegeTier
  status: AppStatus
  deadline?: string // ISO
  requirements: { id: ID; label: string; done: boolean }[]
  notes?: string
}

export interface Scholarship {
  id: ID
  name: string
  amount: number
  deadline?: string
  status: 'saved' | 'applying' | 'submitted' | 'won'
  url?: string
  requirement?: string
}

export interface Activity {
  id: ID
  name: string
  role: string
  category: string
  hoursPerWeek?: number
  weeksPerYear?: number
  years: number[]
  description: string
}

/** Story Vault — private life stories to draw on for essays. */
export interface Story {
  id: ID
  title: string
  prompt?: string
  text: string
  tags: string[]
}

export type MilestoneKind = 'academic' | 'leadership' | 'personal' | 'award' | 'project'

export interface Milestone {
  id: ID
  date: string // ISO
  title: string
  description: string
  kind: MilestoneKind
}

export type PortfolioKind = 'project' | 'writing' | 'art' | 'code' | 'other'

export interface PortfolioItem {
  id: ID
  title: string
  kind: PortfolioKind
  description: string
  url?: string
  tags: string[]
}

export type SourceKind = 'book' | 'article' | 'website' | 'video' | 'journal'

/** Research Assistant — a tracked source with notes and citation fields. */
export interface Source {
  id: ID
  classId?: ID
  kind: SourceKind
  title: string
  author?: string
  year?: string
  publisher?: string
  url?: string
  accessed?: string
  notes: string
}
