/**
 * Pulls assignments straight from Schoology (via the server, which holds the
 * key) and maps each to the student's Astra classes. Returns the same
 * ParsedAssignment shape as the paste importer, so both feed one review UI.
 */
import type { ParsedAssignment } from './parse'

interface ClassRef {
  id: string
  code: string
  name: string
}

export interface SchoologyResult {
  assignments: ParsedAssignment[]
  sections: string[]
  error?: string
}

export async function syncSchoology(classes: ClassRef[]): Promise<SchoologyResult> {
  try {
    const res = await fetch('/api/schoology')
    const data = (await res.json()) as {
      assignments?: unknown
      sections?: unknown
      error?: string
    }
    if (!res.ok) {
      return { assignments: [], sections: [], error: data.error || `Error ${res.status}` }
    }
    const list = Array.isArray(data.assignments) ? data.assignments : []
    const assignments = list
      .map((raw) => {
        const a = raw as Record<string, unknown>
        const title = typeof a.title === 'string' ? a.title.trim().slice(0, 120) : ''
        if (!title) return null
        return {
          title,
          classId: matchClass(a.className, classes),
          dueDate: typeof a.dueDate === 'string' ? a.dueDate : null,
          estMinutes: typeof a.estMinutes === 'number' ? a.estMinutes : 45,
          isTest: a.isTest === true,
        } satisfies ParsedAssignment
      })
      .filter((a): a is ParsedAssignment => a !== null)
    const sections = Array.isArray(data.sections)
      ? data.sections.filter((s): s is string => typeof s === 'string')
      : []
    return { assignments, sections }
  } catch {
    return {
      assignments: [],
      sections: [],
      error: 'Could not reach the Schoology sync. Try again in a moment.',
    }
  }
}

/** Fuzzy-match a Schoology course title to an Astra class by name or code. */
function matchClass(className: unknown, classes: ClassRef[]): string | null {
  if (typeof className !== 'string' || !className.trim()) return null
  const lower = className.toLowerCase()
  const hit = classes.find((c) => {
    const name = c.name.toLowerCase()
    const code = c.code.toLowerCase()
    return (
      lower.includes(name) ||
      name.includes(lower) ||
      (code.length > 1 && lower.includes(code))
    )
  })
  return hit?.id ?? null
}
