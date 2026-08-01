import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Lock,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { computeGpa, useData } from '#/data/store'
import { Card } from '#/components/ui/Card'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { TrendChart } from '#/components/ui/TrendChart'
import { BarChart } from '#/components/ui/BarChart'
import { durationMinutes, weekDays } from '#/lib/calendar'
import { minutesLabel } from '#/lib/format'
import { cn } from '#/lib/utils'

export function Overview() {
  const data = useData()
  const { events, assignments, decks, journal, student, classes, gpaHistory } =
    data
  const gpa = computeGpa(data)

  // Study minutes per weekday this week.
  const days = weekDays(new Date())
  const studyByDay = days.map((d) => {
    const mins = events
      .filter(
        (e) =>
          e.kind === 'study' &&
          new Date(e.start).toDateString() === d.toDateString(),
      )
      .reduce((s, e) => s + durationMinutes(e.start, e.end), 0)
    return {
      label: d.toLocaleDateString([], { weekday: 'narrow' }),
      value: Math.round(mins),
    }
  })
  const weekStudy = studyByDay.reduce((s, d) => s + d.value, 0)
  const doneCount = assignments.filter(
    (a) => a.status === 'done' || a.status === 'graded',
  ).length
  const totalCards = decks.reduce((s, d) => s + d.cards.length, 0)

  const achievements = [
    { icon: BookOpen, label: 'Class tracker', earned: classes.length >= 1, hint: 'Add a class' },
    { icon: Layers, label: 'Deck builder', earned: decks.length >= 1, hint: 'Make a deck' },
    { icon: Flame, label: 'Week streak', earned: student.streakDays >= 7, hint: '7-day streak' },
    { icon: CheckCircle2, label: 'Finisher', earned: doneCount >= 3, hint: 'Finish 3 tasks' },
    { icon: TrendingUp, label: 'Honor roll', earned: gpa.weighted >= 4, hint: '4.0+ GPA' },
    { icon: Sparkles, label: 'Reflective', earned: journal.length >= 1, hint: 'Journal once' },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8">
      {/* Stat tiles */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Clock} tone="accent" value={minutesLabel(weekStudy)} label="Study this week" />
        <Tile icon={CheckCircle2} tone="success" value={String(doneCount)} label="Tasks done" />
        <Tile icon={Flame} tone="warning" value={`${student.streakDays}d`} label="Current streak" />
        <Tile icon={Layers} tone="primary" value={String(totalCards)} label="Flashcards" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Study time chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold">Study time this week</h2>
            <span className="ml-auto text-xs text-muted-foreground">minutes</span>
          </div>
          <div className="p-5">
            <BarChart data={studyByDay} unit="" />
          </div>
        </Card>

        {/* Level / gamification */}
        <Card className="flex flex-col items-center justify-center gap-3 p-6 aurora">
          <ProgressRing
            value={(student.xp / student.xpToNext) * 100}
            size={110}
            stroke={9}
            colorVar="var(--primary)"
            label={
              <div className="text-center">
                <div className="text-2xl font-bold">Lv {student.level}</div>
                <div className="text-[10px] text-muted-foreground">
                  {student.xp}/{student.xpToNext} XP
                </div>
              </div>
            }
          />
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-sm font-semibold">
              <Zap className="h-4 w-4 text-warning" />
              {student.xpToNext - student.xp} XP to level {student.level + 1}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Earn XP by finishing tasks and hitting study goals.
            </p>
          </div>
        </Card>

        {/* GPA trend */}
        <Card>
          <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">GPA trend</h2>
          </div>
          <div className="p-5">
            <div className="mb-2 text-2xl font-bold">{gpa.weighted.toFixed(2)}</div>
            <TrendChart
              data={gpaHistory.map((g) => ({ label: g.label, value: g.weighted }))}
              min={4.2}
              max={4.6}
              height={90}
            />
          </div>
        </Card>

        {/* Achievements */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
            <Award className="h-4 w-4 text-warning" />
            <h2 className="text-sm font-semibold">Achievements</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              {achievements.filter((a) => a.earned).length}/{achievements.length}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 p-5 sm:grid-cols-6">
            {achievements.map((a) => (
              <div key={a.label} className="flex flex-col items-center text-center">
                <div
                  className={cn(
                    'grid h-12 w-12 place-items-center rounded-2xl',
                    a.earned
                      ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {a.earned ? <a.icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
                <span className="mt-1.5 text-[11px] font-medium leading-tight">
                  {a.label}
                </span>
                {!a.earned && (
                  <span className="text-[10px] text-subtle">{a.hint}</span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

function Tile({
  icon: Icon,
  tone,
  value,
  label,
}: {
  icon: typeof Clock
  tone: 'accent' | 'success' | 'warning' | 'primary'
  value: string
  label: string
}) {
  const toneCls = {
    accent: 'text-accent',
    success: 'text-success',
    warning: 'text-warning',
    primary: 'text-primary',
  }[tone]
  return (
    <Card className="p-4">
      <Icon className={cn('h-5 w-5', toneCls)} />
      <div className="mt-2 text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  )
}
