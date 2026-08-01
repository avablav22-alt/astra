import { useState } from 'react'
import { Check, Flame, Plus, Repeat, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { Habit } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Button } from '#/components/ui/Button'
import { Input } from '#/components/ui/Input'
import { addDays } from '#/lib/calendar'
import { cn, colorVar } from '#/lib/utils'

const EMOJIS = ['🧠', '📖', '🌙', '💪', '💧', '🎯', '✍️', '🧘']

function dayIso(d: Date) {
  return d.toISOString().slice(0, 10)
}

/** Current consecutive-day streak ending today (or yesterday). */
function streak(h: Habit): number {
  const set = new Set(h.completions)
  let count = 0
  let d = new Date()
  if (!set.has(dayIso(d))) d = addDays(d, -1) // allow "not yet today"
  while (set.has(dayIso(d))) {
    count++
    d = addDays(d, -1)
  }
  return count
}

export function Habits() {
  const { habits } = useData()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(EMOJIS[0])

  const last7 = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6))
  const today = dayIso(new Date())

  const add = () => {
    if (!name.trim()) return
    actions.addHabit({
      name: name.trim(),
      emoji,
      colorIndex: (habits.length % 6) + 1,
      createdAt: new Date().toISOString(),
      completions: [],
    })
    setName('')
    setEmoji(EMOJIS[0])
    setAdding(false)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Repeat className="h-4 w-4" /> Habits
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            {habits.length} habits
          </h1>
        </div>
        <Button variant="primary" onClick={() => setAdding((a) => !a)}>
          <Plus className="h-4 w-4" /> New habit
        </Button>
      </header>

      {adding && (
        <Card className="mb-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-lg text-lg transition',
                    emoji === e ? 'bg-primary-soft ring-2 ring-primary' : 'hover:bg-muted',
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && add()}
              placeholder="e.g. Review flashcards"
              className="h-10 min-w-[10rem] flex-1"
            />
            <Button variant="primary" onClick={add} disabled={!name.trim()}>
              Add
            </Button>
          </div>
        </Card>
      )}

      {/* Header row of last 7 days */}
      <div className="mb-2 grid grid-cols-[1fr_repeat(7,2rem)_2.5rem] items-center gap-1 px-4 text-[10px] text-muted-foreground">
        <span />
        {last7.map((d) => (
          <span key={d.toISOString()} className="text-center">
            {d.toLocaleDateString([], { weekday: 'narrow' })}
          </span>
        ))}
        <span className="text-center">🔥</span>
      </div>

      <div className="space-y-2">
        {habits.map((h) => {
          const s = streak(h)
          return (
            <Card key={h.id} className="p-3">
              <div className="grid grid-cols-[1fr_repeat(7,2rem)_2.5rem] items-center gap-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="text-lg">{h.emoji}</span>
                  <span className="truncate text-sm font-medium">{h.name}</span>
                  <button
                    onClick={() => actions.removeHabit(h.id)}
                    aria-label="Delete habit"
                    className="text-muted-foreground opacity-0 transition hover:text-danger group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {last7.map((d) => {
                  const iso = dayIso(d)
                  const done = h.completions.includes(iso)
                  const isToday = iso === today
                  return (
                    <button
                      key={iso}
                      onClick={() => actions.toggleHabit(h.id, iso)}
                      aria-label={`Toggle ${h.name} on ${iso}`}
                      className={cn(
                        'mx-auto grid h-7 w-7 place-items-center rounded-lg border transition',
                        done
                          ? 'border-transparent text-white'
                          : isToday
                            ? 'border-dashed border-primary text-transparent hover:bg-muted'
                            : 'border-border text-transparent hover:bg-muted',
                      )}
                      style={done ? { background: colorVar(h.colorIndex) } : undefined}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </button>
                  )
                })}
                <span className="flex items-center justify-center gap-0.5 text-xs font-semibold">
                  <Flame className={cn('h-3.5 w-3.5', s > 0 ? 'text-warning' : 'text-muted-foreground')} />
                  {s}
                </span>
              </div>
            </Card>
          )
        })}
        {habits.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No habits yet. Small, daily actions build momentum.
          </p>
        )}
      </div>
    </div>
  )
}
