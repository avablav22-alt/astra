/**
 * The data access layer.
 *
 * Everything the UI needs comes through `useData()` and the pure selectors
 * below. Today it returns the in-memory mock; in a later phase the same shape
 * is served from Supabase (React Query + row-level security) and no screen has
 * to change. Selectors are deliberately pure so they can move to the server or
 * be memoized freely.
 */
import type { Assignment, Class } from './types'
import {
  assignments as mockAssignments,
  classes as mockClasses,
  events as mockEvents,
  gpaHistory as mockGpaHistory,
  gradeCategories as mockGradeCategories,
  insight as mockInsight,
  student as mockStudent,
} from './mock'

export function useData() {
  // A thin hook so components read from one place. When Supabase lands this
  // becomes a set of queries with the same return shape.
  return {
    student: mockStudent,
    classes: mockClasses,
    gradeCategories: mockGradeCategories,
    assignments: mockAssignments,
    events: mockEvents,
    gpaHistory: mockGpaHistory,
    insight: mockInsight,
  }
}

export function classById(classes: Class[], id?: string): Class | undefined {
  return classes.find((c) => c.id === id)
}

/* ---------------------------------------------------------------------------
   Priority scoring — the ranking behind "here's what matters most today".
   Combines urgency (due date), grade impact (category weight hint), and effort.
   Higher score = do it sooner. Returns 0–100.
--------------------------------------------------------------------------- */
export function priorityScore(a: Assignment, classes: Class[]): number {
  if (a.status === 'done' || a.status === 'graded') return 0

  const hoursUntilDue =
    (new Date(a.dueDate).getTime() - Date.now()) / (1000 * 60 * 60)

  // Urgency: steep as the deadline approaches, gentle past a week out.
  let urgency: number
  if (hoursUntilDue <= 0) urgency = 100
  else if (hoursUntilDue <= 24) urgency = 95
  else if (hoursUntilDue <= 48) urgency = 80
  else if (hoursUntilDue <= 72) urgency = 66
  else if (hoursUntilDue <= 168) urgency = 45
  else urgency = 28

  const impactMap = { low: 12, medium: 26, high: 40 } as const
  const impact = impactMap[a.weightHint ?? 'medium']

  // A class you're closer to slipping a letter grade in earns a nudge.
  const cls = classById(classes, a.classId)
  const fragility = cls ? Math.max(0, 12 - (cls.currentGrade % 10)) : 0

  // Effort: bigger tasks deserve an earlier start (spread-out weighting).
  const effort = Math.min(12, a.estMinutes / 12)

  return Math.round(
    Math.min(100, urgency * 0.55 + impact + fragility * 0.4 + effort * 0.4),
  )
}

export function rankedAssignments(
  assignments: Assignment[],
  classes: Class[],
): Array<Assignment & { score: number }> {
  return assignments
    .filter((a) => a.status !== 'done' && a.status !== 'graded')
    .map((a) => ({ ...a, score: priorityScore(a, classes) }))
    .sort((a, b) => b.score - a.score)
}

/* ---------------------------------------------------------------------------
   GPA — weighted (AP/Honors bump) and unweighted 4.0 scale.
--------------------------------------------------------------------------- */
function gradePoints(letter: string): number {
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
    D: 1.0,
    F: 0,
  }
  return table[letter] ?? 0
}

export function computeGpa(classes: Class[]): {
  weighted: number
  unweighted: number
} {
  if (classes.length === 0) return { weighted: 0, unweighted: 0 }
  let w = 0
  let u = 0
  let credits = 0
  for (const c of classes) {
    const base = gradePoints(c.letter)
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

/** Convert a 0–100 percentage into the letter used elsewhere. */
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
  if (p >= 60) return 'D'
  return 'F'
}
