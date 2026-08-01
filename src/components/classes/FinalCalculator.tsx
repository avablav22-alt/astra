import { useMemo, useState } from 'react'
import { Sparkles, Target } from 'lucide-react'
import { neededOnFinal, percentToLetter } from '#/data/store'
import type { GradeCategory } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Select } from '#/components/ui/Input'
import { cn } from '#/lib/utils'

/** Lower-bound percentage for each target letter. */
const TARGETS: { letter: string; min: number }[] = [
  { letter: 'A+', min: 97 },
  { letter: 'A', min: 93 },
  { letter: 'A-', min: 90 },
  { letter: 'B+', min: 87 },
  { letter: 'B', min: 83 },
  { letter: 'B-', min: 80 },
  { letter: 'C+', min: 77 },
  { letter: 'C', min: 73 },
]

export function FinalCalculator({
  currentPercent,
  colorVar,
  categories,
}: {
  currentPercent: number | null
  colorVar: string
  categories: GradeCategory[]
}) {
  // Default the final's weight to a category that looks like a final, else 20%.
  const guessedWeight = useMemo(() => {
    const finalCat = categories.find((c) => /final|exam/i.test(c.name))
    return finalCat?.weight ?? 20
  }, [categories])

  const [target, setTarget] = useState('A-')
  const [finalWeight, setFinalWeight] = useState(guessedWeight)
  const [whatIf, setWhatIf] = useState(90)

  const targetMin = TARGETS.find((t) => t.letter === target)?.min ?? 90

  if (currentPercent == null) {
    return (
      <Card>
        <Header />
        <div className="p-5 text-sm text-muted-foreground">
          Add a few grades and Astra will tell you exactly what you need on the
          final to hit your target.
        </div>
      </Card>
    )
  }

  const needed = neededOnFinal(currentPercent, finalWeight, targetMin)
  const projected =
    currentPercent * (1 - finalWeight / 100) + whatIf * (finalWeight / 100)

  let status: { tone: 'success' | 'warning' | 'danger'; msg: string }
  if (needed <= 0) {
    status = {
      tone: 'success',
      msg: `Locked in — even a 0% on the final keeps your ${target}.`,
    }
  } else if (needed > 100) {
    status = {
      tone: 'danger',
      msg: `A ${target} isn't reachable from the final alone (would need over 100%).`,
    }
  } else {
    status = {
      tone: needed > 95 ? 'warning' : 'success',
      msg: `Score at least this on the final to finish with an ${target}.`,
    }
  }

  const toneClasses = {
    success: 'text-success',
    warning: 'text-warning-soft-foreground',
    danger: 'text-danger',
  } as const

  return (
    <Card>
      <Header />
      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Target grade
            </span>
            <Select value={target} onChange={(e) => setTarget(e.target.value)}>
              {TARGETS.map((t) => (
                <option key={t.letter} value={t.letter}>
                  {t.letter} ({t.min}%+)
                </option>
              ))}
            </Select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Final is worth
            </span>
            <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3">
              <input
                type="number"
                min={0}
                max={100}
                value={finalWeight}
                onChange={(e) => setFinalWeight(Number(e.target.value))}
                className="w-full bg-transparent text-sm tabular-nums outline-none"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </label>
        </div>

        {/* The answer */}
        <div
          className="rounded-2xl p-4 text-center"
          style={{
            background: `color-mix(in oklch, ${colorVar} 10%, transparent)`,
          }}
        >
          <div className="text-xs font-medium text-muted-foreground">
            You need
          </div>
          <div
            className={cn(
              'my-0.5 text-4xl font-bold tabular-nums',
              toneClasses[status.tone],
            )}
          >
            {needed <= 0 ? '✓' : needed > 100 ? '—' : `${needed.toFixed(1)}%`}
          </div>
          <p className="text-xs text-muted-foreground">{status.msg}</p>
        </div>

        {/* What-if */}
        <div className="rounded-2xl border border-border p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">
              What if I score
            </span>
            <span className="font-bold tabular-nums">{whatIf}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={whatIf}
            onChange={(e) => setWhatIf(Number(e.target.value))}
            className="w-full accent-[var(--color-accent)]"
            aria-label="Hypothetical final score"
          />
          <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
            <span className="text-xs text-muted-foreground">
              Final grade would be
            </span>
            <span className="text-lg font-bold tabular-nums">
              {projected.toFixed(1)}%
              <span className="ml-1.5 text-sm font-semibold text-muted-foreground">
                {percentToLetter(projected)}
              </span>
            </span>
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-[11px] text-subtle">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
          Current grade ({currentPercent.toFixed(1)}%) is treated as the{' '}
          {100 - finalWeight}% of your grade that's already done.
        </p>
      </div>
    </Card>
  )
}

function Header() {
  return (
    <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
      <Target className="h-4 w-4 text-accent" />
      <h2 className="text-sm font-semibold">What do I need on the final?</h2>
    </div>
  )
}
