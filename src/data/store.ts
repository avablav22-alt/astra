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
import type {
  Assignment,
  AssignmentStatus,
  CalendarEvent,
  Class,
  Essay,
  Flashcard,
  FlashcardDeck,
  GradeCategory,
  GradeItem,
  Note,
  Reading,
  Source,
  Student,
} from './types'
import {
  assignments as seedAssignments,
  classes as seedClasses,
  decks as seedDecks,
  essays as seedEssays,
  events as seedEvents,
  gpaHistory as seedGpaHistory,
  gradeCategories as seedCategories,
  gradeItems as seedGradeItems,
  insight as seedInsight,
  notes as seedNotes,
  readings as seedReadings,
  sources as seedSources,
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
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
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

/** The full data view the UI reads from: persisted DB + the (demo) feed that
 *  stays anchored to "now". Later phases persist the feed too. */
export function useData() {
  const db = useDb()
  return {
    ...db,
    gpaHistory: seedGpaHistory,
    insight: seedInsight,
  }
}

/* ---------------------------------------------------------------------------
   Actions — the only way state changes.
--------------------------------------------------------------------------- */
export const actions = {
  reset() {
    localStorage.removeItem(KEY)
    set(seed())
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
