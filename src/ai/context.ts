import type { Db } from '#/data/store'
import {
  classById,
  classLetter,
  classPercent,
  computeGpa,
  rankedAssignments,
} from '#/data/store'
import { dueLabel } from '#/lib/format'
import { isToday } from '#/lib/calendar'

export interface AiContext {
  studentName: string
  gpa: { weighted: number; unweighted: number }
  classes: {
    id: string
    code: string
    name: string
    letter: string
    pct: number | null
    colorIndex: number
  }[]
  open: {
    id: string
    title: string
    classId: string
    classCode: string
    score: number
    dueText: string
    dueUrgent: boolean
    estMinutes: number
    isTest: boolean
    dueDate: string
  }[]
  todayEvents: { title: string; kind: string; start: string; end: string }[]
}

export function buildContext(db: Db): AiContext {
  const gpa = computeGpa(db)
  const classes = db.classes.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    letter: classLetter(db, c.id),
    pct: classPercent(db, c.id),
    colorIndex: c.colorIndex,
  }))
  const open = rankedAssignments(db.assignments, db).map((a) => {
    const due = dueLabel(a.dueDate)
    return {
      id: a.id,
      title: a.title,
      classId: a.classId,
      classCode: classById(db.classes, a.classId)?.code ?? '',
      score: a.score,
      dueText: due.text,
      dueUrgent: due.urgent,
      estMinutes: a.estMinutes,
      isTest: a.estMinutes === 0,
      dueDate: a.dueDate,
    }
  })
  const todayEvents = db.events
    .filter((e) => isToday(new Date(e.start)))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .map((e) => ({ title: e.title, kind: e.kind, start: e.start, end: e.end }))

  return { studentName: db.student.name, gpa, classes, open, todayEvents }
}

/** A plain-text brief — this is what a real Anthropic system prompt would carry
 *  so the model always has the student's full picture. */
export function contextSummary(db: Db): string {
  const ctx = buildContext(db)
  const lines: string[] = []
  lines.push(`Student: ${ctx.studentName}`)
  lines.push(
    `GPA: ${ctx.gpa.weighted.toFixed(2)} weighted / ${ctx.gpa.unweighted.toFixed(
      2,
    )} unweighted`,
  )
  lines.push('Classes:')
  for (const c of ctx.classes) {
    lines.push(
      `  - ${c.code} (${c.name}): ${c.letter}${
        c.pct != null ? ` ${c.pct.toFixed(1)}%` : ''
      }`,
    )
  }
  lines.push('Open work (priority-ranked):')
  for (const a of ctx.open.slice(0, 10)) {
    lines.push(
      `  - [${a.score}] ${a.title} · ${a.classCode} · ${a.dueText}${
        a.isTest ? ' (test)' : ` · ~${a.estMinutes}m`
      }`,
    )
  }
  return lines.join('\n')
}
