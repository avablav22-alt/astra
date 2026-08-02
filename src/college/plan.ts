/**
 * Turns a school name into a personalized application checklist.
 *
 * When the AI backend is live (`/api/college`), Claude tailors the checklist to
 * that specific school and the student's profile. Otherwise we fall back to a
 * solid, real Common App checklist so the feature always produces something
 * useful — never a broken or empty state.
 */
export interface CollegePlan {
  requirements: string[]
  advice: string
}

/** A genuinely useful default — the Common App backbone every school shares. */
const DEFAULT_REQUIREMENTS = [
  'Create Common App account and add this school',
  'Personal statement (650 words)',
  'School-specific supplemental essay(s)',
  'Request 2 teacher letters of recommendation',
  'Counselor recommendation + school report',
  'Send official transcript',
  'Decide on test scores (check test-optional policy)',
  'Finalize activities list / resume',
  'Pay application fee or submit fee waiver',
  'Submit mid-year report after first semester',
]

export async function generateCollegePlan(
  college: string,
  tier: string,
  context: string,
): Promise<CollegePlan> {
  try {
    const res = await fetch('/api/college', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ college, tier, context }),
    })
    if (!res.ok) throw new Error(`college endpoint ${res.status}`)
    const data = (await res.json()) as Partial<CollegePlan>
    const requirements = Array.isArray(data.requirements)
      ? data.requirements.map(String).filter((s) => s.trim()).slice(0, 14)
      : []
    if (requirements.length === 0) throw new Error('empty checklist')
    return {
      requirements,
      advice: typeof data.advice === 'string' ? data.advice : '',
    }
  } catch {
    return { requirements: DEFAULT_REQUIREMENTS, advice: '' }
  }
}
