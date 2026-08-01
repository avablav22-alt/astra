/**
 * Parse pasted syllabus text into a class + weighted grade categories (and any
 * dated items). Heuristic and offline — regexes for the "Category … NN%" tables
 * and instructor/course lines that nearly every syllabus contains. The review
 * screen lets the student fix anything before it's created.
 */
import type { Weekday } from '#/data/types'

export interface ParsedSyllabus {
  className: string
  code: string
  teacher: string
  isAP: boolean
  meetingDays: Weekday[]
  categories: { name: string; weight: number }[]
  events: { title: string; date: string }[] // ISO dates
  warnings: string[]
}

const DAY_MAP: Record<string, Weekday> = {
  mon: 'Mon', monday: 'Mon',
  tue: 'Tue', tues: 'Tue', tuesday: 'Tue',
  wed: 'Wed', weds: 'Wed', wednesday: 'Wed',
  thu: 'Thu', thur: 'Thu', thurs: 'Thu', thursday: 'Thu',
  fri: 'Fri', friday: 'Fri',
}

function titleCaseCode(name: string): string {
  const words = name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean)
  if (words.length === 0) return 'CLASS'
  if (words.length <= 2) return words.join(' ').toUpperCase().slice(0, 8)
  return words.map((w) => w[0].toUpperCase()).join('').slice(0, 6)
}

export function parseSyllabus(text: string): ParsedSyllabus {
  const warnings: string[] = []
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)

  // --- Course name ---
  let className = ''
  const courseLine = lines.find((l) => /^(course|class)\s*[:\-]/i.test(l))
  if (courseLine) className = courseLine.replace(/^(course|class)\s*[:\-]\s*/i, '')
  if (!className) {
    className =
      lines.find((l) => /\b(AP|Honors|Calculus|Biology|History|English|Spanish|Chemistry|Physics)\b/.test(l)) ??
      lines[0] ??
      'New Class'
  }
  className = className.replace(/\s{2,}/g, ' ').slice(0, 60)
  const isAP = /\bAP\b|advanced placement/i.test(className) || /\bAP\b/.test(text.slice(0, 200))

  // --- Teacher ---
  let teacher = ''
  const teacherLine = lines.find((l) =>
    /^(instructor|teacher|professor|prof)\s*[:\-]/i.test(l),
  )
  if (teacherLine) teacher = teacherLine.replace(/^[^:\-]+[:\-]\s*/, '')
  else {
    const honorific = text.match(/\b((?:Mr|Ms|Mrs|Dr|Sra?|Mx)\.?\s+[A-Z][a-z]+)/)
    if (honorific) teacher = honorific[1]
  }
  teacher = teacher.trim().slice(0, 40)

  // --- Meeting days ---
  const meetingDays: Weekday[] = []
  const dayLine =
    lines.find((l) => /\b(meets?|schedule|days?)\b/i.test(l)) ?? ''
  for (const [k, v] of Object.entries(DAY_MAP)) {
    if (new RegExp(`\\b${k}\\b`, 'i').test(dayLine) && !meetingDays.includes(v))
      meetingDays.push(v)
  }

  // --- Grade categories: "Name .... 40%" ---
  const categories: { name: string; weight: number }[] = []
  const seen = new Set<string>()
  const catRe = /([A-Za-z][A-Za-z &/'-]{1,28}?)\s*[:.\-–—]*\s*(\d{1,3})\s*%/g
  let m: RegExpExecArray | null
  while ((m = catRe.exec(text))) {
    const name = m[1].trim().replace(/\s{2,}/g, ' ')
    const weight = Number(m[2])
    const key = name.toLowerCase()
    if (weight < 1 || weight > 100 || seen.has(key)) continue
    if (/^(the|and|is|of|a|grade|total)$/i.test(name)) continue
    seen.add(key)
    categories.push({ name, weight })
  }
  const weightTotal = categories.reduce((s, c) => s + c.weight, 0)
  if (categories.length === 0)
    warnings.push('No grading weights found — add categories manually.')
  else if (weightTotal !== 100)
    warnings.push(`Detected weights total ${weightTotal}% — review before saving.`)

  // --- Dated items: "Sep 12 — Unit 1 Test" / "10/14 Midterm" ---
  const events: { title: string; date: string }[] = []
  const year = new Date().getFullYear()
  const dateRe =
    /\b(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})|(\d{1,2})\/(\d{1,2}))\s*[—–\-:.]*\s*([A-Za-z][^\n]{2,50})?/g
  const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']
  let d: RegExpExecArray | null
  while ((d = dateRe.exec(text)) && events.length < 20) {
    let date: Date | null = null
    if (d[1]) date = new Date(year, months.indexOf(d[1].toLowerCase().slice(0, 3)), Number(d[2]))
    else if (d[3]) date = new Date(year, Number(d[3]) - 1, Number(d[4]))
    const title = (d[5] || 'Syllabus item').trim().replace(/[.,;]$/, '')
    if (date && !isNaN(date.getTime())) {
      date.setHours(9, 0, 0, 0)
      events.push({ title: title.slice(0, 50), date: date.toISOString() })
    }
  }

  return {
    className,
    code: titleCaseCode(className),
    teacher,
    isAP,
    meetingDays: meetingDays.length ? meetingDays : ['Mon', 'Wed', 'Fri'],
    categories,
    events,
    warnings,
  }
}
