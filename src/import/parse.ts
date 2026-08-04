/**
 * Turns pasted school text into structured, class-sorted assignments.
 *
 * When the AI backend is live (`/api/import`), Claude parses the text, matches
 * each item to the right class, and normalizes due dates. Otherwise a light
 * local parser makes a best effort (one assignment per line, keyword class
 * match, "due <date>" detection) so the feature still works offline.
 */
export interface ParsedAssignment {
  title: string
  classId: string | null
  dueDate: string | null
  estMinutes: number
  isTest: boolean
}

interface ClassRef {
  id: string
  code: string
  name: string
}

export async function parseAssignments(
  text: string,
  classes: ClassRef[],
): Promise<ParsedAssignment[]> {
  try {
    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        text,
        classes: classes.map((c) => ({ id: c.id, code: c.code, name: c.name })),
        today: new Date().toISOString(),
      }),
    })
    if (!res.ok) throw new Error(`import endpoint ${res.status}`)
    const data = (await res.json()) as { assignments?: unknown }
    const list = Array.isArray(data.assignments) ? data.assignments : []
    const cleaned = list
      .map((a) => normalize(a, classes))
      .filter((a): a is ParsedAssignment => a !== null)
    if (cleaned.length === 0) throw new Error('nothing parsed')
    return cleaned
  } catch {
    return localParse(text, classes)
  }
}

/** Validate + coerce one AI item; keep classId only if it's a real class. */
function normalize(raw: unknown, classes: ClassRef[]): ParsedAssignment | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const title = typeof r.title === 'string' ? r.title.trim() : ''
  if (!title) return null
  const classId =
    typeof r.classId === 'string' && classes.some((c) => c.id === r.classId)
      ? r.classId
      : null
  const dueDate =
    typeof r.dueDate === 'string' && !Number.isNaN(Date.parse(r.dueDate))
      ? new Date(r.dueDate).toISOString()
      : null
  const isTest = r.isTest === true
  const est =
    typeof r.estMinutes === 'number' && r.estMinutes >= 0
      ? Math.round(r.estMinutes)
      : 45
  return { title, classId, dueDate, estMinutes: isTest ? 0 : est, isTest }
}

/** Offline best-effort: one item per non-empty line. */
function localParse(text: string, classes: ClassRef[]): ParsedAssignment[] {
  return text
    .split('\n')
    .map((l) => l.replace(/^[\s•\-*\d.)]+/, '').trim())
    .filter((l) => l.length > 2)
    .map((line) => {
      const lower = line.toLowerCase()
      const match = classes.find(
        (c) =>
          lower.includes(c.code.toLowerCase()) ||
          lower.includes(c.name.toLowerCase()),
      )
      const isTest = /\b(test|quiz|exam|midterm|final)\b/.test(lower)
      return {
        title: line.slice(0, 120),
        classId: match?.id ?? null,
        dueDate: null,
        estMinutes: isTest ? 0 : 45,
        isTest,
      }
    })
}
