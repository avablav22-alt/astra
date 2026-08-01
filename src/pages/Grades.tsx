import { Link } from 'react-router-dom'
import { Award, TrendingUp } from 'lucide-react'
import {
  classLetter,
  classPercent,
  computeGpa,
  gradePoints,
  useData,
} from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { TrendChart } from '#/components/ui/TrendChart'
import { colorVar } from '#/lib/utils'

export function Grades() {
  const data = useData()
  const { classes, gpaHistory, student } = data
  const gpa = computeGpa(data)
  const goalPct = Math.min(100, (gpa.weighted / student.gpaGoal) * 100)

  // Blend the live weighted GPA into the historical trend as the latest point.
  const trend = [
    ...gpaHistory.slice(0, -1).map((g) => ({ label: g.label, value: g.weighted })),
    { label: 'Now', value: gpa.weighted },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <TrendingUp className="h-4 w-4" /> Grades &amp; GPA
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
          Your academic standing
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* GPA hero */}
        <Card className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-[auto_1fr]">
            <div className="flex gap-6">
              <GpaStat label="Weighted" value={gpa.weighted} accent="primary" />
              <div className="w-px bg-border" />
              <GpaStat label="Unweighted" value={gpa.unweighted} accent="accent" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>Weighted GPA trend</span>
                <span className="flex items-center gap-1 font-medium text-success">
                  <TrendingUp className="h-3.5 w-3.5" />
                  toward {student.gpaGoal.toFixed(1)} goal
                </span>
              </div>
              <TrendChart
                data={trend}
                min={Math.min(...trend.map((t) => t.value)) - 0.15}
                max={Math.max(...trend.map((t) => t.value)) + 0.15}
                height={96}
              />
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px] text-muted-foreground">
                  <span>Goal progress</span>
                  <span className="font-medium">{goalPct.toFixed(0)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-1000"
                    style={{ width: `${goalPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Honor summary */}
        <Card className="flex flex-col justify-center gap-3 p-6 aurora">
          <Award className="h-7 w-7 text-primary" />
          <div>
            <div className="text-sm text-muted-foreground">This term</div>
            <div className="text-lg font-bold">
              {classes.filter((c) => (classPercent(data, c.id) ?? 0) >= 90).length}{' '}
              of {classes.length} classes at A-level
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {classes.filter((c) => c.isAP).length} AP courses are lifting your
            weighted GPA above a 4.0.
          </p>
        </Card>
      </div>

      {/* Per-class table */}
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-semibold">By class</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Class</th>
                <th className="px-3 py-2.5 text-center font-medium">Grade</th>
                <th className="px-3 py-2.5 text-right font-medium">Percent</th>
                <th className="px-3 py-2.5 text-right font-medium">Points</th>
                <th className="px-5 py-2.5 text-right font-medium">Weighted</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => {
                const pct = classPercent(data, c.id)
                const letter = classLetter(data, c.id)
                const base = gradePoints(letter)
                const weighted = base + (c.isAP ? 1 : 0)
                return (
                  <tr
                    key={c.id}
                    className="border-b border-border/60 transition hover:bg-muted/50"
                  >
                    <td className="px-5 py-3">
                      <Link
                        to={`/classes/${c.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <ProgressRing
                          value={pct ?? 0}
                          size={30}
                          stroke={4}
                          colorVar={colorVar(c.colorIndex)}
                        />
                        <div>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {c.code}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <Badge
                        tone={base >= 3.7 ? 'success' : base >= 3 ? 'primary' : 'warning'}
                      >
                        {letter}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {pct == null ? '—' : `${pct.toFixed(1)}%`}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-muted-foreground">
                      {base.toFixed(1)}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums">
                      {weighted.toFixed(1)}
                      {c.isAP && (
                        <span className="ml-1 text-[10px] text-success">+1</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="px-5 py-3" colSpan={3}>
                  Grade point average
                </td>
                <td className="px-3 py-3 text-right tabular-nums">
                  {gpa.unweighted.toFixed(2)}
                </td>
                <td className="px-5 py-3 text-right tabular-nums text-primary">
                  {gpa.weighted.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  )
}

function GpaStat({
  label,
  value,
  accent,
}: {
  label: string
  value: number
  accent: 'primary' | 'accent'
}) {
  return (
    <div>
      <div
        className={`text-4xl font-bold tabular-nums lg:text-5xl ${
          accent === 'primary' ? 'text-gradient' : ''
        }`}
      >
        {value.toFixed(2)}
      </div>
      <div className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label} GPA
      </div>
    </div>
  )
}
