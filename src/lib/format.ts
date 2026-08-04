/** Small date/number formatting helpers shared across the app. */

export function timeOfDay(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** Human "due" label relative to now: "Due today", "Tomorrow", "in 3 days". */
export function dueLabel(iso: string): { text: string; urgent: boolean } {
  const due = new Date(iso)
  const ms = due.getTime() - Date.now()
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)
  const dayDiff = Math.floor(
    (new Date(due).setHours(0, 0, 0, 0) - startOfToday.getTime()) /
      (1000 * 60 * 60 * 24),
  )

  if (ms < 0) return { text: 'Overdue', urgent: true }
  if (dayDiff === 0) return { text: 'Due today', urgent: true }
  if (dayDiff === 1) return { text: 'Tomorrow', urgent: true }
  if (dayDiff <= 6) return { text: `In ${dayDiff} days`, urgent: dayDiff <= 2 }
  return {
    text: due.toLocaleDateString([], { month: 'short', day: 'numeric' }),
    urgent: false,
  }
}

export function fullDate(d: Date = new Date()): string {
  return d.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function greeting(name: string): string {
  const h = new Date().getHours()
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  const first = name.trim().split(' ')[0]
  return first ? `${part}, ${first}` : part
}

export function minutesLabel(m: number): string {
  if (m <= 0) return '—'
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  const rem = m % 60
  return rem ? `${h}h ${rem}m` : `${h}h`
}
