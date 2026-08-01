import type { Assignment, CalendarEvent, Class } from '#/data/types'
import { classById } from '#/data/store'
import {
  WEEKDAY_LABELS,
  isSameDay,
  isToday,
  monthGrid,
} from '#/lib/calendar'
import { cn, colorVar } from '#/lib/utils'
import { timeOfDay } from '#/lib/format'

export function MonthView({
  date,
  events,
  assignments,
  classes,
  onSelectDay,
}: {
  date: Date
  events: CalendarEvent[]
  assignments: Assignment[]
  classes: Class[]
  onSelectDay: (d: Date) => void
}) {
  const grid = monthGrid(date)
  const month = date.getMonth()

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className="grid grid-cols-7 border-b border-border bg-surface">
        {WEEKDAY_LABELS.map((d) => (
          <div
            key={d}
            className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {grid.map((day, i) => {
          const inMonth = day.getMonth() === month
          const dayEvents = events
            .filter((e) => isSameDay(new Date(e.start), day))
            .sort(
              (a, b) =>
                new Date(a.start).getTime() - new Date(b.start).getTime(),
            )
          const due = assignments.filter((a) =>
            isSameDay(new Date(a.dueDate), day),
          )
          return (
            <button
              key={i}
              onClick={() => onSelectDay(day)}
              className={cn(
                'min-h-[104px] border-b border-r border-border p-1.5 text-left transition hover:bg-muted/40',
                (i + 1) % 7 === 0 && 'border-r-0',
                !inMonth && 'bg-surface/40',
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={cn(
                    'grid h-6 w-6 place-items-center rounded-full text-xs font-medium',
                    isToday(day) && 'bg-primary text-primary-foreground',
                    !isToday(day) && !inMonth && 'text-subtle',
                    !isToday(day) && inMonth && 'text-foreground',
                  )}
                >
                  {day.getDate()}
                </span>
                {due.length > 0 && (
                  <span className="flex gap-0.5">
                    {due.slice(0, 3).map((a) => (
                      <span
                        key={a.id}
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          background: colorVar(
                            classById(classes, a.classId)?.colorIndex ?? 1,
                          ),
                        }}
                      />
                    ))}
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => {
                  const c = classById(classes, e.classId)
                  const col =
                    e.kind === 'study'
                      ? 'var(--accent)'
                      : colorVar(c?.colorIndex ?? 1)
                  return (
                    <div
                      key={e.id}
                      className="flex items-center gap-1 truncate rounded px-1 py-0.5 text-[10px] font-medium"
                      style={{
                        background: `color-mix(in oklch, ${col} 14%, transparent)`,
                        color: col,
                      }}
                    >
                      <span className="tabular-nums opacity-70">
                        {timeOfDay(e.start).replace(':00', '')}
                      </span>
                      <span className="truncate">{e.title}</span>
                    </div>
                  )
                })}
                {dayEvents.length > 3 && (
                  <div className="px-1 text-[10px] text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
