import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileUp, GraduationCap, Plus, Sparkles } from 'lucide-react'
import {
  actions,
  classLetter,
  classPercent,
  computeGpa,
  useData,
} from '#/data/store'
import type { Class, Weekday } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { ClassDialog } from '#/components/classes/ClassDialog'
import { SyllabusDialog } from '#/components/classes/SyllabusDialog'
import { colorTint, colorVar } from '#/lib/utils'

const WEEK: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export function Classes() {
  const data = useData()
  const { classes } = data
  const gpa = computeGpa(data)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [syllabusOpen, setSyllabusOpen] = useState(false)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <BookOpen className="h-4 w-4" />
            Classes
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
            {classes.length} classes this term
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="card flex items-center gap-2.5 px-3.5 py-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <div className="leading-tight">
              <div className="text-sm font-bold tabular-nums">
                {gpa.weighted.toFixed(2)}
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  / {gpa.unweighted.toFixed(2)}
                </span>
              </div>
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                Weighted / Unweighted GPA
              </div>
            </div>
          </div>
          <Button variant="soft" onClick={() => setSyllabusOpen(true)}>
            <FileUp className="h-4 w-4" />
            Import syllabus
          </Button>
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Add class
          </Button>
        </div>
      </header>

      <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((c) => {
          const pct = classPercent(data, c.id)
          return (
            <Link key={c.id} to={`/classes/${c.id}`}>
              <Card hover className="h-full overflow-hidden">
                <div
                  className="h-1.5 w-full"
                  style={{ background: colorVar(c.colorIndex) }}
                />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        className="pill mb-2"
                        style={{
                          background: colorTint(c.colorIndex),
                          color: colorVar(c.colorIndex),
                        }}
                      >
                        {c.code}
                      </span>
                      <h3 className="truncate text-base font-semibold">
                        {c.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {c.teacher}
                      </p>
                    </div>
                    <ProgressRing
                      value={pct ?? 0}
                      size={56}
                      stroke={6}
                      colorVar={colorVar(c.colorIndex)}
                      label={
                        <span className="text-sm font-bold">
                          {classLetter(data, c.id)}
                        </span>
                      }
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className="flex gap-1">
                      {WEEK.map((d) => (
                        <span
                          key={d}
                          className={
                            c.meetingDays.includes(d)
                              ? 'font-semibold text-foreground'
                              : 'opacity-40'
                          }
                        >
                          {d[0]}
                        </span>
                      ))}
                    </span>
                    <span className="flex items-center gap-2">
                      {c.isAP && <Badge tone="primary">AP</Badge>}
                      <span className="tabular-nums">
                        {pct == null ? 'No grades' : `${pct.toFixed(1)}%`}
                      </span>
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}

        {/* Add-class tile */}
        <button
          onClick={() => setDialogOpen(true)}
          className="group grid min-h-[190px] place-items-center rounded-3xl border-2 border-dashed border-border text-muted-foreground transition hover:border-primary hover:text-primary"
        >
          <span className="flex flex-col items-center gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-muted transition group-hover:bg-primary-soft">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium">Add a class</span>
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation()
                setSyllabusOpen(true)
              }}
              className="flex items-center gap-1 text-xs text-accent hover:underline"
            >
              <Sparkles className="h-3 w-3" /> or import a syllabus
            </span>
          </span>
        </button>
      </div>

      <ClassDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSave={(payload: Omit<Class, 'id'>) => {
          actions.addClass(payload)
          setDialogOpen(false)
        }}
      />
      <SyllabusDialog
        open={syllabusOpen}
        onClose={() => setSyllabusOpen(false)}
      />
    </div>
  )
}
