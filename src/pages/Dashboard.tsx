import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Flame,
  GraduationCap,
  ListChecks,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import {
  classById,
  classLetter,
  classPercent,
  computeGpa,
  rankedAssignments,
  useData,
} from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { TrendChart } from '#/components/ui/TrendChart'
import { dueLabel, greeting, minutesLabel, timeOfDay } from '#/lib/format'
import { cn, colorVar } from '#/lib/utils'

export function Dashboard() {
  const data = useData()
  const { student, classes, assignments, events, gpaHistory, insight } = data
  const gpa = computeGpa(data)
  const ranked = rankedAssignments(assignments, data).slice(0, 4)
  const totalStudy = events
    .filter((e) => e.kind === 'study')
    .reduce(
      (m, e) =>
        m + (new Date(e.end).getTime() - new Date(e.start).getTime()) / 60000,
      0,
    )

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
      {/* Hero */}
      <div className="stagger mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {new Date().toLocaleDateString([], {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
            {greeting(student.name)}
          </h1>
        </div>
        <div className="flex gap-2">
          <StatChip
            icon={GraduationCap}
            label="Weighted GPA"
            value={gpa.weighted.toFixed(2)}
            tone="primary"
          />
          <StatChip
            icon={Flame}
            label="Day streak"
            value={String(student.streakDays)}
            tone="warning"
          />
          <StatChip
            icon={Clock}
            label="Study today"
            value={minutesLabel(totalStudy)}
            tone="accent"
          />
        </div>
      </div>

      {/* AI insight — the "here's what matters most today" line */}
      <Card className="stagger mb-6 overflow-hidden aurora">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <Badge tone="primary">Astra insight</Badge>
              <span className="text-xs text-muted-foreground">
                Ranked by due date × grade weight × effort
              </span>
            </div>
            <h2 className="text-base font-semibold">{insight.headline}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {insight.body}
            </p>
          </div>
          <Link to="/calendar" className="shrink-0 self-start sm:self-center">
            <Button variant="primary">
              {insight.action}
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Priority assignments */}
          <Card>
            <SectionHead
              icon={ListChecks}
              title="What matters most"
              hint={`${ranked.length} prioritized`}
            />
            <div className="divide-y divide-border">
              {ranked.map((a) => {
                const cls = classById(classes, a.classId)
                const due = dueLabel(a.dueDate)
                return (
                  <div
                    key={a.id}
                    className="group flex items-center gap-3 px-5 py-3 transition hover:bg-muted/50"
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-xs font-bold"
                      style={{
                        background: `color-mix(in oklch, ${colorVar(
                          cls?.colorIndex ?? 1,
                        )} 16%, transparent)`,
                        color: colorVar(cls?.colorIndex ?? 1),
                      }}
                    >
                      {a.score}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {a.title}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{cls?.code}</span>
                        {a.estMinutes > 0 && (
                          <>
                            <span aria-hidden>·</span>
                            <span>{minutesLabel(a.estMinutes)}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <Badge tone={due.urgent ? 'danger' : 'neutral'}>
                      {due.text}
                    </Badge>
                  </div>
                )
              })}
            </div>
            <div className="px-5 py-3">
              <Link to="/assignments">
                <Button variant="ghost" size="sm" className="w-full">
                  View all assignments
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* Today's schedule */}
          <Card>
            <SectionHead
              icon={CalendarDays}
              title="Today's schedule"
              hint={`${events.length} events`}
            />
            <div className="space-y-1 p-3">
              {events.map((e) => {
                const cls = classById(classes, e.classId)
                const isStudy = e.kind === 'study'
                return (
                  <div
                    key={e.id}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-muted/50"
                  >
                    <div className="w-16 shrink-0 text-right text-xs font-medium text-muted-foreground">
                      {timeOfDay(e.start)}
                    </div>
                    <div
                      className="h-8 w-1 shrink-0 rounded-full"
                      style={{
                        background: isStudy
                          ? 'var(--color-accent)'
                          : colorVar(cls?.colorIndex ?? 1),
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {e.title}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {e.location}
                        {' · '}
                        {timeOfDay(e.start)}–{timeOfDay(e.end)}
                      </div>
                    </div>
                    {isStudy && <Badge tone="accent">Focus</Badge>}
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* GPA */}
          <Card>
            <SectionHead icon={TrendingUp} title="GPA" />
            <div className="px-5 pb-4">
              <div className="mb-3 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight">
                  {gpa.weighted.toFixed(2)}
                </span>
                <span className="text-sm text-muted-foreground">weighted</span>
                <span className="ml-auto text-sm text-muted-foreground">
                  {gpa.unweighted.toFixed(2)} unweighted
                </span>
              </div>
              {gpaHistory.length >= 2 ? (
                <>
                  <TrendChart
                    data={gpaHistory.map((g) => ({
                      label: g.label,
                      value: g.weighted,
                    }))}
                  />
                  <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                    {gpaHistory.map((g) => (
                      <span key={g.label}>{g.label}</span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {classes.length === 0
                    ? 'Add your classes and grades to see your GPA here.'
                    : 'Your GPA updates live as you add grades.'}
                </p>
              )}
            </div>
          </Card>

          {/* Grade snapshots */}
          <Card>
            <SectionHead icon={GraduationCap} title="Grade snapshots" />
            <div className="grid grid-cols-1 gap-1 p-3">
              {classes.map((c) => {
                const pct = classPercent(data, c.id)
                return (
                  <Link
                    key={c.id}
                    to={`/classes/${c.id}`}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-muted/50"
                  >
                    <ProgressRing
                      value={pct ?? 0}
                      size={44}
                      stroke={5}
                      colorVar={colorVar(c.colorIndex)}
                      label={
                        <span className="text-[11px] font-bold">
                          {classLetter(data, c.id)}
                        </span>
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {c.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {c.teacher}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums">
                        {pct == null ? '—' : `${pct.toFixed(1)}%`}
                      </div>
                      <div
                        className={cn(
                          'flex items-center justify-end gap-0.5 text-[11px] font-medium',
                          c.trend >= 0 ? 'text-success' : 'text-danger',
                        )}
                      >
                        {c.trend >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {c.trend >= 0 ? '+' : ''}
                        {c.trend.toFixed(1)}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ---- small presentational helpers ------------------------------------- */

function StatChip({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Flame
  label: string
  value: string
  tone: 'primary' | 'accent' | 'warning'
}) {
  const toneMap = {
    primary: 'text-primary',
    accent: 'text-accent',
    warning: 'text-warning',
  } as const
  return (
    <div className="card flex items-center gap-2.5 px-3 py-2">
      <Icon className={cn('h-4 w-4', toneMap[tone])} />
      <div className="leading-tight">
        <div className="text-sm font-bold tabular-nums">{value}</div>
        <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  )
}

function SectionHead({
  icon: Icon,
  title,
  hint,
}: {
  icon: typeof ListChecks
  title: string
  hint?: string
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <h3 className="text-sm font-semibold">{title}</h3>
      {hint && (
        <span className="ml-auto text-xs text-muted-foreground">{hint}</span>
      )}
    </div>
  )
}
