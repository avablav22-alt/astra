import type { CalendarEvent, Class } from '#/data/types'
import { classById } from '#/data/store'
import {
  durationMinutes,
  isToday,
  minutesSinceMidnight,
  weekDays,
} from '#/lib/calendar'
import { cn, colorVar } from '#/lib/utils'
import { timeOfDay } from '#/lib/format'

const DAY_START = 7 // 7am
const DAY_END = 22 // 10pm
const HOUR_PX = 52
const HOURS = Array.from({ length: DAY_END - DAY_START }, (_, i) => DAY_START + i)

export function WeekView({
  date,
  events,
  classes,
  onEventClick,
}: {
  date: Date
  events: CalendarEvent[]
  classes: Class[]
  onEventClick?: (e: CalendarEvent) => void
}) {
  const days = weekDays(date)
  const gridHeight = (DAY_END - DAY_START) * HOUR_PX

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      {/* Header row */}
      <div className="grid grid-cols-[3rem_repeat(7,1fr)] border-b border-border bg-surface">
        <div />
        {days.map((d) => (
          <div
            key={d.toISOString()}
            className="border-l border-border px-1 py-2 text-center"
          >
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
              {d.toLocaleDateString([], { weekday: 'short' })}
            </div>
            <div
              className={cn(
                'mx-auto mt-0.5 grid h-6 w-6 place-items-center rounded-full text-sm font-semibold',
                isToday(d) && 'bg-primary text-primary-foreground',
              )}
            >
              {d.getDate()}
            </div>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div className="max-h-[560px] overflow-y-auto">
        <div
          className="grid grid-cols-[3rem_repeat(7,1fr)]"
          style={{ height: gridHeight }}
        >
          {/* Hour gutter */}
          <div className="relative">
            {HOURS.map((h, i) => (
              <div
                key={h}
                className="absolute right-1.5 -translate-y-1/2 text-[10px] text-muted-foreground"
                style={{ top: i * HOUR_PX }}
              >
                {h % 12 === 0 ? 12 : h % 12}
                {h < 12 ? 'a' : 'p'}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dayEvents = events.filter(
              (e) =>
                new Date(e.start).toDateString() === day.toDateString(),
            )
            return (
              <div
                key={day.toISOString()}
                className="relative border-l border-border"
              >
                {HOURS.map((_, i) => (
                  <div
                    key={i}
                    className="border-b border-border/60"
                    style={{ height: HOUR_PX }}
                  />
                ))}
                {dayEvents.map((e) => {
                  const startMin = minutesSinceMidnight(e.start)
                  const top =
                    ((startMin - DAY_START * 60) / 60) * HOUR_PX
                  const height = Math.max(
                    18,
                    (durationMinutes(e.start, e.end) / 60) * HOUR_PX - 2,
                  )
                  if (top < -HOUR_PX) return null
                  const c = classById(classes, e.classId)
                  const col =
                    e.kind === 'study'
                      ? 'var(--accent)'
                      : colorVar(c?.colorIndex ?? 1)
                  return (
                    <button
                      key={e.id}
                      onClick={() => onEventClick?.(e)}
                      className="absolute inset-x-0.5 overflow-hidden rounded-md px-1.5 py-1 text-left text-[10px] leading-tight transition hover:brightness-105"
                      style={{
                        top,
                        height,
                        background: `color-mix(in oklch, ${col} 18%, var(--card))`,
                        borderLeft: `2.5px solid ${col}`,
                      }}
                    >
                      <div className="truncate font-semibold" style={{ color: col }}>
                        {e.title}
                      </div>
                      {height > 30 && (
                        <div className="truncate text-muted-foreground">
                          {timeOfDay(e.start)}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
