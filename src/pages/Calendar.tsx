import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { actions, classById, useData } from '#/data/store'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { MonthView } from '#/components/calendar/MonthView'
import { WeekView } from '#/components/calendar/WeekView'
import { PlannerDialog } from '#/components/calendar/PlannerDialog'
import {
  addDays,
  isSameDay,
  monthLabel,
  weekLabel,
} from '#/lib/calendar'
import { fullDate, timeOfDay } from '#/lib/format'
import { cn, colorVar } from '#/lib/utils'

type View = 'month' | 'week'

export function Calendar() {
  const data = useData()
  const { events, assignments, classes } = data
  const [view, setView] = useState<View>('month')
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState<Date | null>(null)
  const [planner, setPlanner] = useState(false)

  const step = (dir: number) =>
    setCursor((c) => addDays(c, dir * (view === 'month' ? 30 : 7)))

  const dayEvents = selected
    ? events
        .filter((e) => isSameDay(new Date(e.start), selected))
        .sort(
          (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
        )
    : []
  const dayDue = selected
    ? assignments.filter((a) => isSameDay(new Date(a.dueDate), selected))
    : []

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => step(-1)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => step(1)}
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" /> Calendar
            </div>
            <h1 className="text-xl font-bold tracking-tight lg:text-2xl">
              {view === 'month' ? monthLabel(cursor) : weekLabel(cursor)}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="soft" size="sm" onClick={() => setCursor(new Date())}>
            Today
          </Button>
          <div className="flex gap-1 rounded-xl bg-muted p-1">
            {(['month', 'week'] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition',
                  view === v
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <Button variant="accent" size="sm" onClick={() => setPlanner(true)}>
            <Sparkles className="h-4 w-4" /> Plan my time
          </Button>
        </div>
      </header>

      {view === 'month' ? (
        <MonthView
          date={cursor}
          events={events}
          assignments={assignments}
          classes={classes}
          onSelectDay={(d) => setSelected(d)}
        />
      ) : (
        <WeekView date={cursor} events={events} classes={classes} />
      )}

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: 'var(--accent)' }}
          />
          Study block
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          Class
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
          Assignment due
        </span>
      </div>

      {/* Day agenda drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-40 flex justify-end"
          role="dialog"
          aria-label="Day agenda"
        >
          <div
            className="absolute inset-0 bg-foreground/25 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <div className="relative z-10 flex w-full max-w-sm animate-[scale-in_0.25s_var(--ease-spring)_both] flex-col border-l border-border bg-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <div className="text-xs text-muted-foreground">
                  {isSameDay(selected, new Date()) ? 'Today' : 'Agenda'}
                </div>
                <h2 className="text-base font-semibold">{fullDate(selected)}</h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {dayDue.length > 0 && (
                <div>
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
                    Due
                  </div>
                  <div className="space-y-1.5">
                    {dayDue.map((a) => {
                      const c = classById(classes, a.classId)
                      return (
                        <Link
                          key={a.id}
                          to="/assignments"
                          className="flex items-center gap-2.5 rounded-xl border border-border p-2.5 text-sm hover:bg-muted/50"
                        >
                          <span
                            className="h-6 w-1 rounded-full"
                            style={{ background: colorVar(c?.colorIndex ?? 1) }}
                          />
                          <span className="flex-1 truncate">{a.title}</span>
                          <Badge>{c?.code}</Badge>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
                  Schedule
                </div>
                {dayEvents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nothing scheduled. Use “Plan my time” to fill it.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {dayEvents.map((e) => {
                      const c = classById(classes, e.classId)
                      const col =
                        e.kind === 'study'
                          ? 'var(--accent)'
                          : colorVar(c?.colorIndex ?? 1)
                      return (
                        <div
                          key={e.id}
                          className="group flex items-center gap-2.5 rounded-xl border border-border p-2.5"
                        >
                          <span className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                            {timeOfDay(e.start)}
                          </span>
                          <span
                            className="h-8 w-1 rounded-full"
                            style={{ background: col }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium">
                              {e.title}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {timeOfDay(e.start)}–{timeOfDay(e.end)}
                              {e.location ? ` · ${e.location}` : ''}
                            </div>
                          </div>
                          {e.kind === 'study' && (
                            <button
                              onClick={() => actions.removeEvent(e.id)}
                              aria-label="Remove study block"
                              className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground opacity-0 transition hover:bg-danger-soft hover:text-danger-soft-foreground group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="border-t border-border p-4">
              <Button
                variant="accent"
                className="w-full"
                onClick={() => {
                  setSelected(null)
                  setPlanner(true)
                }}
              >
                <Sparkles className="h-4 w-4" /> Plan this time
              </Button>
            </div>
          </div>
        </div>
      )}

      <PlannerDialog open={planner} onClose={() => setPlanner(false)} />
    </div>
  )
}
