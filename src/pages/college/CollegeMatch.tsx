import { useMemo, useState } from 'react'
import { Check, Plus, Sparkles } from 'lucide-react'
import { actions, computeGpa, useData } from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import {
  INTEREST_TAGS,
  matchColleges,
  type CollegeRecord,
} from '#/college/matcher'
import { cn } from '#/lib/utils'

const TIER_TONE = { reach: 'danger', target: 'warning', safety: 'success' } as const

export function CollegeMatch() {
  const data = useData()
  const gpa = computeGpa(data)
  const [interests, setInterests] = useState<string[]>(['stem', 'cs'])
  const [size, setSize] = useState<CollegeRecord['size'] | undefined>(undefined)

  const results = useMemo(
    () => matchColleges(gpa.unweighted, interests, size).slice(0, 8),
    [gpa.unweighted, interests, size],
  )
  const listed = new Set(data.colleges.map((c) => c.name.toLowerCase()))

  const toggle = (t: string) =>
    setInterests((cur) =>
      cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t],
    )

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <header className="mb-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <Sparkles className="h-4 w-4" /> College Match
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
          Schools that fit your {gpa.unweighted.toFixed(2)} GPA &amp; interests
        </h1>
      </header>

      <Card className="mb-5 p-4">
        <div className="mb-3">
          <div className="mb-1.5 text-xs font-medium text-muted-foreground">
            Interests
          </div>
          <div className="flex flex-wrap gap-1.5">
            {INTEREST_TAGS.map((t) => (
              <button
                key={t}
                onClick={() => toggle(t)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium capitalize transition',
                  interests.includes(t)
                    ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                    : 'border-border text-muted-foreground hover:bg-muted',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-xs font-medium text-muted-foreground">
            Campus size
          </div>
          <div className="flex gap-1.5">
            {(['small', 'medium', 'large'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSize(size === s ? undefined : s)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium capitalize transition',
                  size === s
                    ? 'border-accent bg-accent-soft text-accent-soft-foreground'
                    : 'border-border text-muted-foreground hover:bg-muted',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {results.map((r) => {
          const already = listed.has(r.name.toLowerCase())
          return (
            <Card key={r.name} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">{r.name}</h3>
                  <p className="text-xs capitalize text-muted-foreground">
                    {r.size} · {r.setting}
                  </p>
                </div>
                <Badge tone={TIER_TONE[r.tier]} className="capitalize">
                  {r.tier}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                    style={{ width: `${r.fit}%` }}
                  />
                </div>
                <span className="text-xs font-semibold tabular-nums">{r.fit}%</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {r.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-muted px-1.5 py-0.5 text-[10px] capitalize text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <Button
                  variant={already ? 'ghost' : 'soft'}
                  size="sm"
                  disabled={already}
                  onClick={() =>
                    actions.addCollege({
                      name: r.name,
                      tier: r.tier,
                      status: 'considering',
                      requirements: [
                        { id: `rq_${Date.now()}a`, label: 'Application', done: false },
                        { id: `rq_${Date.now()}b`, label: 'Essays', done: false },
                      ],
                    })
                  }
                >
                  {already ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Added
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Add
                    </>
                  )}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
