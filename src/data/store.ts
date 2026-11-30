/**
 * The data access layer.
 *
 * A small reactive store backed by localStorage. Components read through
 * `useData()` / `useDb()` and mutate through the exported actions; every change
 * persists and re-renders subscribers. The *shape* is what a Supabase-backed
 * version will return later, so screens won't change when the backend does.
 *
 * Grades are never stored on a Class — they are *derived* from grade entries
 * and category weights by the pure selectors at the bottom of this file.
 */
import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { dueLabel } from '#/lib/format'
import type {
  Activity,
  AiInsight,
  Assignment,
  AssignmentStatus,
  BrainDumpItem,
  CalendarEvent,
  Class,
  College,
  Essay,
  Flashcard,
  FlashcardDeck,
  GradeCategory,
  GradeItem,
  Habit,
  JournalEntry,
  Milestone,
  Note,
  PortfolioItem,
  Reading,
  Resource,
  Scholarship,
  Source,
  Story,
  Student,
} from './types'
import {
  activities as seedActivities,
  assignments as seedAssignments,
  brainDump as seedBrainDump,
  classes as seedClasses,
  colleges as seedColleges,
  decks as seedDecks,
  essays as seedEssays,
  events as seedEvents,
  gradeCategories as seedCategories,
  gradeItems as seedGradeItems,
  habits as seedHabits,
  journal as seedJournal,
  milestones as seedMilestones,
  notes as seedNotes,
  portfolio as seedPortfolio,
  readings as seedReadings,
  resources as seedResources,
  scholarships as seedScholarships,
  sources as seedSources,
  stories as seedStories,
  student as seedStudent,
} from './mock'

/* The persisted slice — the student's own data. */
export interface Db {
  student: Student
  classes: Class[]
  gradeCategories: GradeCategory[]
  gradeItems: GradeItem[]
  assignments: Assignment[]
  events: CalendarEvent[]
  notes: Note[]
  decks: FlashcardDeck[]
  readings: Reading[]
  essays: Essay[]
  sources: Source[]
  journal: JournalEntry[]
  habits: Habit[]
  brainDump: BrainDumpItem[]
  resources: Resource[]
  colleges: College[]
  scholarships: Scholarship[]
  activities: Activity[]
  stories: Story[]
  milestones: Milestone[]
  portfolio: PortfolioItem[]
}

const KEY = 'astra-db-v1'

function seed(): Db {
  return {
    student: seedStudent,
    classes: seedClasses,
    gradeCategories: seedCategories,
    gradeItems: seedGradeItems,
    assignments: seedAssignments,
    events: seedEvents,
    notes: seedNotes,
    decks: seedDecks,
    readings: seedReadings,
    essays: seedEssays,
    sources: seedSources,
    journal: seedJournal,
    habits: seedHabits,
    brainDump: seedBrainDump,
    resources: seedResources,
    colleges: seedColleges,
    scholarships: seedScholarships,
    activities: seedActivities,
    stories: seedStories,
    milestones: seedMilestones,
    portfolio: seedPortfolio,
  }
}

/** A clean, empty workspace — what a brand-new account starts from. Keeps a
 *  blank student profile so the UI has something to render; everything else is
 *  empty so there are no remnants of the demo student. */
export function emptyDb(): Db {
  return {
    student: {
      id: uid('stu'),
      name: '',
      school: '',
      gradeYear: 12,
      gradeLabel: '12th grade',
      avatarInitials: '',
      gpaGoal: 4.0,
      streakDays: 0,
      level: 1,
      xp: 0,
      xpToNext: 1000,
    },
    classes: [],
    gradeCategories: [],
    gradeItems: [],
    assignments: [],
    events: [],
    notes: [],
    decks: [],
    readings: [],
    essays: [],
    sources: [],
    journal: [],
    habits: [],
    brainDump: [],
    resources: [],
    colleges: [],
    scholarships: [],
    activities: [],
    stories: [],
    milestones: [],
    portfolio: [],
  }
}

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw) as Partial<Db>
    // Shallow-merge onto a fresh seed so new fields survive older saves.
    return { ...seed(), ...parsed }
  } catch {
    return seed()
  }
}

let state: Db = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* private mode / quota — keep working in-memory */
  }
}

function set(next: Db) {
  state = next
  persist()
  listeners.forEach((l) => l())
  if (!applyingRemote) scheduleCloudPush()
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/* ---------------------------------------------------------------------------
   Cloud sync (Supabase).

   The in-memory store above stays the single, synchronous source of truth the
   UI reads from — instant, offline-first. When a user is signed in, every
   change is also mirrored to Supabase as one JSON document per user
   (`astra_state` table, one row keyed by user_id, guarded by RLS). On sign-in
   we pull that document down; last write wins across a user's own devices.

   When Supabase isn't configured, none of this runs and the app is local-only.
--------------------------------------------------------------------------- */
const TABLE = 'astra_state'
let currentUserId: string | null = null
let applyingRemote = false
let pushTimer: ReturnType<typeof setTimeout> | null = null

/* A tiny reactive flag so the UI can show a splash until the first cloud pull
   finishes (avoids a flash of stale/local data before the account loads). */
type SyncStatus = 'idle' | 'pulling' | 'ready' | 'error'
let syncStatus: SyncStatus = supabase ? 'idle' : 'ready'
const syncListeners = new Set<() => void>()
function setSyncStatus(s: SyncStatus) {
  syncStatus = s
  syncListeners.forEach((l) => l())
}
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (cb) => {
      syncListeners.add(cb)
      return () => syncListeners.delete(cb)
    },
    () => syncStatus,
    () => syncStatus,
  )
}

/** Replace the whole store from a remote source without echoing back to cloud. */
function applyRemote(next: Db) {
  applyingRemote = true
  set(next)
  applyingRemote = false
}

function scheduleCloudPush() {
  if (!supabase || !currentUserId) return
  if (pushTimer) clearTimeout(pushTimer)
  pushTimer = setTimeout(() => void pushToCloud(), 800)
}

async function pushToCloud() {
  if (!supabase || !currentUserId) return
  const { error } = await supabase.from(TABLE).upsert(
    {
      user_id: currentUserId,
      data: state as unknown as Record<string, unknown>,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )
  if (error && import.meta.env.DEV) console.error('[astra] cloud push failed', error)
}

/** Called by the auth layer when a user signs in. Pulls their cloud document
 *  (or, for a brand-new account, migrates whatever's local up to the cloud). */
export async function onSignIn(userId: string) {
  currentUserId = userId
  if (!supabase) return
  setSyncStatus('pulling')
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select('data')
      .eq('user_id', userId)
      .maybeSingle()
    if (error) throw error
    if (data?.data) {
      // Existing account → cloud is the source of truth on this device.
      applyRemote({ ...emptyDb(), ...(data.data as Partial<Db>) })
    } else {
      // Brand-new account → start from a clean, empty workspace (no demo
      // student), and save that empty slate to the cloud.
      applyRemote(emptyDb())
      await pushToCloud()
    }
    setSyncStatus('ready')
  } catch (err) {
    if (import.meta.env.DEV) console.error('[astra] cloud pull failed', err)
    // Fall back to whatever's local so the app still works.
    setSyncStatus('ready')
  }
}

/** Wipe to a blank profile and make sure the empty slate reaches the cloud
 *  BEFORE the caller reloads — otherwise a reload would re-pull the old data
 *  (the debounced background push wouldn't have run yet). */
export async function startFresh() {
  if (pushTimer) clearTimeout(pushTimer)
  set(emptyDb())
  if (pushTimer) clearTimeout(pushTimer)
  await pushToCloud()
}

/** Fill the account with the seeded demo student (for showing the app off),
 *  syncing to the cloud before the caller reloads. Reverse with startFresh(). */
export async function loadDemo() {
  if (pushTimer) clearTimeout(pushTimer)
  set(seed())
  if (pushTimer) clearTimeout(pushTimer)
  await pushToCloud()
}

/** Seed demo data into the in-memory store only (no cloud) — used by the public
 *  "View the demo" guest mode so reviewers see a full app without an account. */
export function seedDemoLocal() {
  set(seed())
}

/** Called by the auth layer on sign-out. Clears the view for the next person. */
export function onSignOut() {
  currentUserId = null
  if (pushTimer) clearTimeout(pushTimer)
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  applyRemote(emptyDb())
}

/** A tiny id generator (crypto when available, timestamp fallback). */
export function uid(prefix = 'id'): string {
  const rnd =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}_${rnd}`
}

/* ---------------------------------------------------------------------------
   Hooks
--------------------------------------------------------------------------- */

/** Subscribe to the persisted DB. */
export function useDb(): Db {
  return useSyncExternalStore(subscribe, () => state, () => state)
}

/** The full data view the UI reads from: the persisted DB plus a live,
 *  *derived* feed (insight + GPA trend) computed from the student's real data —
 *  never hardcoded, so an empty profile shows an empty (not fake) dashboard. */
export function useData() {
  const db = useDb()
  return {
    ...db,
    gpaHistory: deriveGpaHistory(db),
    insight: deriveInsight(db),
  }
}

/** The "here's what matters most today" line, built from real open work. */
export function deriveInsight(db: Db): AiInsight {
  const ranked = rankedAssignments(db.assignments, db)
  if (ranked.length === 0) {
    if (db.classes.length === 0) {
      return {
        id: 'insight_empty',
        tone: 'plan',
        headline: 'Welcome to Astra',
        body: 'Add your classes and assignments and Astra will show you exactly what matters most each day — ranked by due date, grade weight, and effort.',
        action: 'Add a class',
      }
    }
    return {
      id: 'insight_clear',
      tone: 'celebrate',
      headline: "You're all caught up",
      body: 'No open assignments right now. Add new work as it comes, or plan a study session to stay ahead.',
      action: 'Plan time',
    }
  }
  const top = ranked[0]
  const cls = classById(db.classes, top.classId)
  const due = dueLabel(top.dueDate)
  return {
    id: 'insight_top',
    tone: 'focus',
    headline: `Focus on ${top.title}`,
    body: `${top.title}${cls ? ` for ${cls.code}` : ''} is ${due.text.toLowerCase()} and ranks highest on your plate right now (due date × grade weight × effort). Start here — it's the single best use of your time today.`,
    action: 'Open study plan',
  }
}

/** A GPA trend series. We don't yet snapshot GPA over time, so this returns a
 *  single current point when there are graded classes, and nothing otherwise —
 *  honest, never invented history. */
export function deriveGpaHistory(
  db: Db,
): { label: string; weighted: number; unweighted: number }[] {
  const gpa = computeGpa(db)
  if (gpa.weighted === 0 && gpa.unweighted === 0) return []
  return [{ label: 'Now', weighted: gpa.weighted, unweighted: gpa.unweighted }]
}

/* ---------------------------------------------------------------------------
   Actions — the only way state changes.
--------------------------------------------------------------------------- */
export const actions = {
  reset() {
    localStorage.removeItem(KEY)
    set(seed())
  },

  /** Wipe everything to a clean, empty workspace (no demo data). Syncs to the
   *  cloud when signed in, so the fresh start persists across devices. */
  clear() {
    set(emptyDb())
  },

  updateStudent(patch: Partial<Student>) {
    set({ ...state, student: { ...state.student, ...patch } })
  },

  addClass(cls: Omit<Class, 'id'>): Class {
    const created: Class = { ...cls, id: uid('cls') }
    set({ ...state, classes: [...state.classes, created] })
    return created
  },
  updateClass(id: string, patch: Partial<Class>) {
    set({
      ...state,
      classes: state.classes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })
  },
  removeClass(id: string) {
    set({
      ...state,
      classes: state.classes.filter((c) => c.id !== id),
      gradeCategories: state.gradeCategories.filter((g) => g.classId !== id),
      gradeItems: state.gradeItems.filter((g) => g.classId !== id),
    })
  },

  addCategory(cat: Omit<GradeCategory, 'id'>): GradeCategory {
    const created = { ...cat, id: uid('gc') }
    set({ ...state, gradeCategories: [...state.gradeCategories, created] })
    return created
  },
  updateCategory(id: string, patch: Partial<GradeCategory>) {
    set({
      ...state,
      gradeCategories: state.gradeCategories.map((g) =>
        g.id === id ? { ...g, ...patch } : g,
      ),
    })
  },
  removeCategory(id: string) {
    set({
      ...state,
      gradeCategories: state.gradeCategories.filter((g) => g.id !== id),
      gradeItems: state.gradeItems.filter((g) => g.categoryId !== id),
    })
  },

  addGradeItem(gitem: Omit<GradeItem, 'id'>): GradeItem {
    const created = { ...gitem, id: uid('gi') }
    set({ ...state, gradeItems: [...state.gradeItems, created] })
    return created
  },
  updateGradeItem(id: string, patch: Partial<GradeItem>) {
    set({
      ...state,
      gradeItems: state.gradeItems.map((g) =>
        g.id === id ? { ...g, ...patch } : g,
      ),
    })
  },
  removeGradeItem(id: string) {
    set({
      ...state,
      gradeItems: state.gradeItems.filter((g) => g.id !== id),
    })
  },

  addAssignment(a: Omit<Assignment, 'id'>): Assignment {
    const created = { ...a, id: uid('a') }
    set({ ...state, assignments: [...state.assignments, created] })
    return created
  },
  updateAssignment(id: string, patch: Partial<Assignment>) {
    set({
      ...state,
      assignments: state.assignments.map((a) =>
        a.id === id ? { ...a, ...patch } : a,
      ),
    })
  },
  removeAssignment(id: string) {
    set({
      ...state,
      assignments: state.assignments.filter((a) => a.id !== id),
    })
  },
  /** Advance an assignment's status: todo → in_progress → done → todo. */
  cycleAssignmentStatus(id: string) {
    const order: AssignmentStatus[] = ['todo', 'in_progress', 'done']
    set({
      ...state,
      assignments: state.assignments.map((a) => {
        if (a.id !== id) return a
        if (a.status === 'graded') return a
        const i = order.indexOf(a.status)
        return { ...a, status: order[(i + 1) % order.length] }
      }),
    })
  },
  setAssignmentDone(id: string, done: boolean) {
    set({
      ...state,
      assignments: state.assignments.map((a) =>
        a.id === id ? { ...a, status: done ? 'done' : 'todo' } : a,
      ),
    })
  },

  addEvent(e: Omit<CalendarEvent, 'id'>): CalendarEvent {
    const created = { ...e, id: uid('e') }
    set({ ...state, events: [...state.events, created] })
    return created
  },
  addEvents(list: Array<Omit<CalendarEvent, 'id'>>) {
    const created = list.map((e) => ({ ...e, id: uid('e') }))
    set({ ...state, events: [...state.events, ...created] })
  },
  updateEvent(id: string, patch: Partial<CalendarEvent>) {
    set({
      ...state,
      events: state.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    })
  },
  removeEvent(id: string) {
    set({ ...state, events: state.events.filter((e) => e.id !== id) })
  },
  /** Clear the study blocks the AI planner created (kind === 'study'). */
  clearStudyBlocks() {
    set({ ...state, events: state.events.filter((e) => e.kind !== 'study') })
  },

  addNote(n: Omit<Note, 'id'>): Note {
    const created = { ...n, id: uid('note') }
    set({ ...state, notes: [created, ...state.notes] })
    return created
  },
  updateNote(id: string, patch: Partial<Note>) {
    set({
      ...state,
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n,
      ),
    })
  },
  removeNote(id: string) {
    set({ ...state, notes: state.notes.filter((n) => n.id !== id) })
  },

  addJournal(j: Omit<JournalEntry, 'id'>): JournalEntry {
    const created = { ...j, id: uid('j') }
    set({ ...state, journal: [created, ...state.journal] })
    return created
  },
  updateJournal(id: string, patch: Partial<JournalEntry>) {
    set({
      ...state,
      journal: state.journal.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    })
  },
  removeJournal(id: string) {
    set({ ...state, journal: state.journal.filter((j) => j.id !== id) })
  },

  addHabit(h: Omit<Habit, 'id'>): Habit {
    const created = { ...h, id: uid('h') }
    set({ ...state, habits: [...state.habits, created] })
    return created
  },
  removeHabit(id: string) {
    set({ ...state, habits: state.habits.filter((h) => h.id !== id) })
  },
  /** Toggle today's completion for a habit. */
  toggleHabit(id: string, dayIso: string) {
    set({
      ...state,
      habits: state.habits.map((h) => {
        if (h.id !== id) return h
        const has = h.completions.includes(dayIso)
        return {
          ...h,
          completions: has
            ? h.completions.filter((d) => d !== dayIso)
            : [...h.completions, dayIso],
        }
      }),
    })
  },

  addBrainDump(text: string): BrainDumpItem {
    const created: BrainDumpItem = {
      id: uid('bd'),
      text,
      createdAt: new Date().toISOString(),
    }
    set({ ...state, brainDump: [created, ...state.brainDump] })
    return created
  },
  removeBrainDump(id: string) {
    set({ ...state, brainDump: state.brainDump.filter((b) => b.id !== id) })
  },
  /** Turn a brain-dump item into an assignment for a class, then clear it. */
  brainDumpToAssignment(id: string, classId: string) {
    const item = state.brainDump.find((b) => b.id === id)
    if (!item) return
    const due = new Date()
    due.setDate(due.getDate() + 2)
    due.setHours(23, 59, 0, 0)
    const created: Assignment = {
      id: uid('a'),
      classId,
      title: item.text,
      dueDate: due.toISOString(),
      status: 'todo',
      estMinutes: 45,
      weightHint: 'medium',
    }
    set({
      ...state,
      assignments: [...state.assignments, created],
      brainDump: state.brainDump.filter((b) => b.id !== id),
    })
  },
  /** Turn a brain-dump item into a note, then clear it. */
  brainDumpToNote(id: string) {
    const item = state.brainDump.find((b) => b.id === id)
    if (!item) return
    const note: Note = {
      id: uid('note'),
      title: item.text.slice(0, 40),
      body: item.text,
      updatedAt: new Date().toISOString(),
    }
    set({
      ...state,
      notes: [note, ...state.notes],
      brainDump: state.brainDump.filter((b) => b.id !== id),
    })
  },

  addResource(r: Omit<Resource, 'id'>): Resource {
    const created = { ...r, id: uid('r') }
    set({ ...state, resources: [created, ...state.resources] })
    return created
  },
  removeResource(id: string) {
    set({ ...state, resources: state.resources.filter((r) => r.id !== id) })
  },

  // --- College OS ---
  addCollege(c: Omit<College, 'id'>): College {
    const created = { ...c, id: uid('col') }
    set({ ...state, colleges: [...state.colleges, created] })
    return created
  },
  updateCollege(id: string, patch: Partial<College>) {
    set({
      ...state,
      colleges: state.colleges.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    })
  },
  removeCollege(id: string) {
    set({ ...state, colleges: state.colleges.filter((c) => c.id !== id) })
  },
  toggleRequirement(collegeId: string, reqId: string) {
    set({
      ...state,
      colleges: state.colleges.map((c) =>
        c.id !== collegeId
          ? c
          : {
              ...c,
              requirements: c.requirements.map((r) =>
                r.id === reqId ? { ...r, done: !r.done } : r,
              ),
            },
      ),
    })
  },

  addScholarship(s: Omit<Scholarship, 'id'>): Scholarship {
    const created = { ...s, id: uid('sch') }
    set({ ...state, scholarships: [...state.scholarships, created] })
    return created
  },
  updateScholarship(id: string, patch: Partial<Scholarship>) {
    set({
      ...state,
      scholarships: state.scholarships.map((s) =>
        s.id === id ? { ...s, ...patch } : s,
      ),
    })
  },
  removeScholarship(id: string) {
    set({ ...state, scholarships: state.scholarships.filter((s) => s.id !== id) })
  },

  addActivity(a: Omit<Activity, 'id'>): Activity {
    const created = { ...a, id: uid('act') }
    set({ ...state, activities: [...state.activities, created] })
    return created
  },
  updateActivity(id: string, patch: Partial<Activity>) {
    set({
      ...state,
      activities: state.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    })
  },
  removeActivity(id: string) {
    set({ ...state, activities: state.activities.filter((a) => a.id !== id) })
  },

  addStory(s: Omit<Story, 'id'>): Story {
    const created = { ...s, id: uid('story') }
    set({ ...state, stories: [created, ...state.stories] })
    return created
  },
  updateStory(id: string, patch: Partial<Story>) {
    set({
      ...state,
      stories: state.stories.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })
  },
  removeStory(id: string) {
    set({ ...state, stories: state.stories.filter((s) => s.id !== id) })
  },

  addMilestone(m: Omit<Milestone, 'id'>): Milestone {
    const created = { ...m, id: uid('ms') }
    set({ ...state, milestones: [...state.milestones, created] })
    return created
  },
  removeMilestone(id: string) {
    set({ ...state, milestones: state.milestones.filter((m) => m.id !== id) })
  },

  addPortfolio(p: Omit<PortfolioItem, 'id'>): PortfolioItem {
    const created = { ...p, id: uid('pf') }
    set({ ...state, portfolio: [created, ...state.portfolio] })
    return created
  },
  updatePortfolio(id: string, patch: Partial<PortfolioItem>) {
    set({
      ...state,
      portfolio: state.portfolio.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })
  },
  removePortfolio(id: string) {
    set({ ...state, portfolio: state.portfolio.filter((p) => p.id !== id) })
  },

  addReading(r: Omit<Reading, 'id'>): Reading {
    const created = { ...r, id: uid('read') }
    set({ ...state, readings: [created, ...state.readings] })
    return created
  },
  updateReading(id: string, patch: Partial<Reading>) {
    set({
      ...state,
      readings: state.readings.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    })
  },
  removeReading(id: string) {
    set({ ...state, readings: state.readings.filter((r) => r.id !== id) })
  },

  addEssay(e: Omit<Essay, 'id'>): Essay {
    const created = { ...e, id: uid('essay') }
    set({ ...state, essays: [created, ...state.essays] })
    return created
  },
  updateEssay(id: string, patch: Partial<Essay>) {
    set({
      ...state,
      essays: state.essays.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e,
      ),
    })
  },
  removeEssay(id: string) {
    set({ ...state, essays: state.essays.filter((e) => e.id !== id) })
  },

  addSource(s: Omit<Source, 'id'>): Source {
    const created = { ...s, id: uid('src') }
    set({ ...state, sources: [created, ...state.sources] })
    return created
  },
  updateSource(id: string, patch: Partial<Source>) {
    set({
      ...state,
      sources: state.sources.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })
  },
  removeSource(id: string) {
    set({ ...state, sources: state.sources.filter((s) => s.id !== id) })
  },

  addDeck(d: Omit<FlashcardDeck, 'id'>): FlashcardDeck {
    const created = { ...d, id: uid('deck') }
    set({ ...state, decks: [created, ...state.decks] })
    return created
  },
  updateDeck(id: string, patch: Partial<FlashcardDeck>) {
    set({
      ...state,
      decks: state.decks.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    })
  },
  removeDeck(id: string) {
    set({ ...state, decks: state.decks.filter((d) => d.id !== id) })
  },
  /** Record a spaced-repetition review outcome for one card (SM-2-lite). */
  reviewCard(deckId: string, cardId: string, grade: 'again' | 'good' | 'easy') {
    set({
      ...state,
      decks: state.decks.map((d) =>
        d.id !== deckId
          ? d
          : {
              ...d,
              cards: d.cards.map((c) =>
                c.id === cardId ? scheduleCard(c, grade) : c,
              ),
            },
      ),
    })
  },
}

/** SM-2-lite: adjust ease + interval and set the next due date. */
function scheduleCard(
  card: Flashcard,
  grade: 'again' | 'good' | 'easy',
): Flashcard {
  let { ease, intervalDays, reps } = card
  if (grade === 'again') {
    ease = Math.max(1.3, ease - 0.2)
    intervalDays = 0 // relearn today
    reps = 0
  } else {
    ease = grade === 'easy' ? ease + 0.15 : ease
    reps += 1
    if (reps === 1) intervalDays = 1
    else if (reps === 2) intervalDays = 3
    else intervalDays = Math.round(intervalDays * ease)
    if (grade === 'easy') intervalDays = Math.round(intervalDays * 1.3)
  }
  const due = new Date()
  due.setHours(8, 0, 0, 0)
  due.setDate(due.getDate() + intervalDays)
  return { ...card, ease, intervalDays, reps, due: due.toISOString() }
}

/** Cards in a deck that are due now (for a study session). */
export function dueCards(deck: FlashcardDeck): Flashcard[] {
  const now = Date.now()
  return deck.cards.filter((c) => new Date(c.due).getTime() <= now)
}

/* ---------------------------------------------------------------------------
   Pure selectors
--------------------------------------------------------------------------- */
export function classById(classes: Class[], id?: string): Class | undefined {
  return classes.find((c) => c.id === id)
}

export function categoriesForClass(
  categories: GradeCategory[],
  classId: string,
): GradeCategory[] {
  return categories.filter((c) => c.classId === classId)
}

export function itemsForCategory(
  items: GradeItem[],
  categoryId: string,
): GradeItem[] {
  return items.filter((i) => i.categoryId === categoryId)
}

/** Category average as a percentage, or null when it has no entries. */
export function categoryAverage(items: GradeItem[]): number | null {
  const real = items
  if (real.length === 0) return null
  const earned = real.reduce((s, i) => s + i.earned, 0)
  const possible = real.reduce((s, i) => s + i.possible, 0)
  if (possible === 0) return null
  return (earned / possible) * 100
}

/** A class's overall grade percentage. Categories without entries are dropped
 *  and the remaining weights renormalized — matching how gradebooks behave. */
export function classPercent(
  db: Pick<Db, 'gradeCategories' | 'gradeItems'>,
  classId: string,
): number | null {
  const cats = categoriesForClass(db.gradeCategories, classId)
  let weighted = 0
  let weightSum = 0
  for (const cat of cats) {
    const avg = categoryAverage(itemsForCategory(db.gradeItems, cat.id))
    if (avg == null) continue
    weighted += avg * cat.weight
    weightSum += cat.weight
  }
  if (weightSum === 0) return null
  return weighted / weightSum
}

export function classLetter(
  db: Pick<Db, 'gradeCategories' | 'gradeItems'>,
  classId: string,
): string {
  const p = classPercent(db, classId)
  return p == null ? '—' : percentToLetter(p)
}

/* ---------------------------------------------------------------------------
   Priority scoring — the ranking behind "here's what matters most today".
--------------------------------------------------------------------------- */
export function priorityScore(
  a: Assignment,
  db: Pick<Db, 'classes' | 'gradeCategories' | 'gradeItems'>,
): number {
  if (a.status === 'done' || a.status === 'graded') return 0

  const hoursUntilDue =
    (new Date(a.dueDate).getTime() - Date.now()) / (1000 * 60 * 60)

  let urgency: number
  if (hoursUntilDue <= 0) urgency = 100
  else if (hoursUntilDue <= 24) urgency = 95
  else if (hoursUntilDue <= 48) urgency = 80
  else if (hoursUntilDue <= 72) urgency = 66
  else if (hoursUntilDue <= 168) urgency = 45
  else urgency = 28

  const impactMap = { low: 12, medium: 26, high: 40 } as const
  const impact = impactMap[a.weightHint ?? 'medium']

  // A class hovering just above a letter boundary earns a nudge.
  const pct = classPercent(db, a.classId)
  const fragility = pct == null ? 0 : Math.max(0, 12 - (pct % 10))

  const effort = Math.min(12, a.estMinutes / 12)

  return Math.round(
    Math.min(100, urgency * 0.55 + impact + fragility * 0.4 + effort * 0.4),
  )
}

export function rankedAssignments(
  assignments: Assignment[],
  db: Pick<Db, 'classes' | 'gradeCategories' | 'gradeItems'>,
): Array<Assignment & { score: number }> {
  return assignments
    .filter((a) => a.status !== 'done' && a.status !== 'graded')
    .map((a) => ({ ...a, score: priorityScore(a, db) }))
    .sort((a, b) => b.score - a.score)
}

/* ---------------------------------------------------------------------------
   GPA — weighted (AP/Honors bump) and unweighted 4.0 scale.
--------------------------------------------------------------------------- */
export function gradePoints(letter: string): number {
  const table: Record<string, number> = {
    'A+': 4.0,
    A: 4.0,
    'A-': 3.7,
    'B+': 3.3,
    B: 3.0,
    'B-': 2.7,
    'C+': 2.3,
    C: 2.0,
    'C-': 1.7,
    'D+': 1.3,
    D: 1.0,
    'D-': 0.7,
    F: 0,
  }
  return table[letter] ?? 0
}

export function computeGpa(db: Db): { weighted: number; unweighted: number } {
  const graded = db.classes.filter((c) => classPercent(db, c.id) != null)
  if (graded.length === 0) return { weighted: 0, unweighted: 0 }
  let w = 0
  let u = 0
  let credits = 0
  for (const c of graded) {
    const base = gradePoints(classLetter(db, c.id))
    const bump = c.isAP ? 1.0 : 0 // AP/IB +1.0
    w += (base + bump) * c.credits
    u += base * c.credits
    credits += c.credits
  }
  return {
    weighted: +(w / credits).toFixed(2),
    unweighted: +(u / credits).toFixed(2),
  }
}

/** Convert a 0–100 percentage into a letter. */
export function percentToLetter(p: number): string {
  if (p >= 97) return 'A+'
  if (p >= 93) return 'A'
  if (p >= 90) return 'A-'
  if (p >= 87) return 'B+'
  if (p >= 83) return 'B'
  if (p >= 80) return 'B-'
  if (p >= 77) return 'C+'
  if (p >= 73) return 'C'
  if (p >= 70) return 'C-'
  if (p >= 67) return 'D+'
  if (p >= 63) return 'D'
  if (p >= 60) return 'D-'
  return 'F'
}

/* ---------------------------------------------------------------------------
   "What do I need on the final?" — the flagship calculator.
   Given the current category picture and a final worth `finalWeight`% of the
   grade, solve for the score needed on that final to reach `targetPercent`.
--------------------------------------------------------------------------- */
export function neededOnFinal(
  currentPercent: number,
  finalWeight: number, // 0–100
  targetPercent: number,
): number {
  const w = finalWeight / 100
  if (w <= 0) return targetPercent
  // target = current*(1-w) + final*w  ⟹  final = (target - current*(1-w)) / w
  return (targetPercent - currentPercent * (1 - w)) / w
}

/* ---------------------------------------------------------------------------
   The AI Planner — "here's the smartest way to spend your time."
   A deterministic scheduler: rank open work by priority, then pack focused
   blocks (Pomodoro-style, with breaks) into the available window. No LLM
   required — the intelligence is in the priority model.
--------------------------------------------------------------------------- */
export interface PlanOptions {
  start: Date
  availableMinutes: number
  blockMinutes?: number
  breakMinutes?: number
}

export interface StudyPlan {
  blocks: Array<Omit<CalendarEvent, 'id'>>
  usedMinutes: number
  covered: Array<{ title: string; classId: string; minutes: number }>
  leftover: string[] // titles that didn't fit
}

export function planStudySessions(
  db: Pick<Db, 'classes' | 'gradeCategories' | 'gradeItems' | 'assignments'>,
  opts: PlanOptions,
): StudyPlan {
  const blockLen = opts.blockMinutes ?? 50
  const breakLen = opts.breakMinutes ?? 10
  const ranked = rankedAssignments(db.assignments, db)

  const blocks: StudyPlan['blocks'] = []
  const covered: StudyPlan['covered'] = []
  const leftover: string[] = []

  let remaining = opts.availableMinutes
  const cursor = new Date(opts.start)
  let used = 0

  for (const a of ranked) {
    // Tests carry no est time — budget a review session for them.
    let need = a.estMinutes > 0 ? a.estMinutes : 45
    if (remaining < 20) {
      leftover.push(a.title)
      continue
    }
    let spentOnThis = 0
    while (need > 0 && remaining >= 20) {
      const len = Math.min(blockLen, need, remaining)
      const startISO = new Date(cursor).toISOString()
      cursor.setMinutes(cursor.getMinutes() + len)
      const endISO = new Date(cursor).toISOString()
      blocks.push({
        title: `Study · ${a.title}`,
        kind: 'study',
        classId: a.classId,
        start: startISO,
        end: endISO,
      })
      need -= len
      remaining -= len
      used += len
      spentOnThis += len
      // Insert a break if there's more to do.
      if (remaining >= 20 && (need > 0 || ranked.indexOf(a) < ranked.length - 1)) {
        cursor.setMinutes(cursor.getMinutes() + breakLen)
      }
    }
    if (spentOnThis > 0)
      covered.push({ title: a.title, classId: a.classId, minutes: spentOnThis })
    if (need > 0) leftover.push(a.title)
  }

  return { blocks, usedMinutes: used, covered, leftover }
}
