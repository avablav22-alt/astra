import { useState } from 'react'
import { NotebookPen, Plus, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Button } from '#/components/ui/Button'
import { cn } from '#/lib/utils'

const MOODS = ['😞', '😕', '😐', '🙂', '😄']

export function Journal() {
  const { journal } = useData()
  const [open, setOpen] = useState(false)
  const [mood, setMood] = useState(3)
  const [text, setText] = useState('')
  const [wins, setWins] = useState('')

  const save = () => {
    if (!text.trim()) return
    actions.addJournal({
      date: new Date().toISOString(),
      mood,
      text: text.trim(),
      wins: wins
        .split('\n')
        .map((w) => w.trim())
        .filter(Boolean),
    })
    setText('')
    setWins('')
    setMood(3)
    setOpen(false)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <NotebookPen className="h-4 w-4" /> Journal
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">Reflections</h1>
        </div>
        <Button variant="primary" onClick={() => setOpen((o) => !o)}>
          <Plus className="h-4 w-4" /> New entry
        </Button>
      </header>

      {open && (
        <Card className="mb-5 p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">How was today?</span>
            <div className="flex gap-1">
              {MOODS.map((m, i) => (
                <button
                  key={i}
                  onClick={() => setMood(i + 1)}
                  className={cn(
                    'grid h-9 w-9 place-items-center rounded-xl text-lg transition',
                    mood === i + 1
                      ? 'bg-primary-soft ring-2 ring-primary'
                      : 'hover:bg-muted',
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What happened today? What did you learn?"
            className="h-24 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
          <textarea
            value={wins}
            onChange={(e) => setWins(e.target.value)}
            placeholder="Today's wins (one per line)"
            className="mt-2 h-16 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save} disabled={!text.trim()}>
              Save entry
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {journal.map((e) => (
          <Card key={e.id} className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <span className="text-2xl">{MOODS[e.mood - 1]}</span>
              <span className="text-sm font-medium">
                {new Date(e.date).toLocaleDateString([], {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <button
                onClick={() => actions.removeJournal(e.id)}
                aria-label="Delete"
                className="ml-auto text-muted-foreground hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed">{e.text}</p>
            {e.wins && e.wins.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {e.wins.map((w, i) => (
                  <span
                    key={i}
                    className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success-soft-foreground"
                  >
                    ✦ {w}
                  </span>
                ))}
              </div>
            )}
          </Card>
        ))}
        {journal.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No entries yet. A daily reflection compounds over years.
          </p>
        )}
      </div>
    </div>
  )
}
