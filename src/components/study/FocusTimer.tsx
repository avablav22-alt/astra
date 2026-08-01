import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { ProgressRing } from '#/components/ui/ProgressRing'
import { Button } from '#/components/ui/Button'
import { cn } from '#/lib/utils'

type Mode = 'focus' | 'break'
const LENGTHS: Record<Mode, number> = { focus: 25 * 60, break: 5 * 60 }

/** A Forest-style Pomodoro timer: a plant grows as you focus; let it finish and
 *  you've grown one. Purely visual, calm, and self-contained. */
export function FocusTimer() {
  const [mode, setMode] = useState<Mode>('focus')
  const [left, setLeft] = useState(LENGTHS.focus)
  const [running, setRunning] = useState(false)
  const [grown, setGrown] = useState(0)
  const tick = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!running) return
    tick.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          // Session complete.
          if (mode === 'focus') setGrown((g) => g + 1)
          const next: Mode = mode === 'focus' ? 'break' : 'focus'
          setMode(next)
          setRunning(false)
          return LENGTHS[next]
        }
        return l - 1
      })
    }, 1000)
    return () => {
      if (tick.current) clearInterval(tick.current)
    }
  }, [running, mode])

  const total = LENGTHS[mode]
  const progress = ((total - left) / total) * 100
  const mm = Math.floor(left / 60)
  const ss = left % 60

  const stage = progress > 75 ? '🌳' : progress > 40 ? '🌿' : progress > 5 ? '🌱' : '🌰'

  const switchMode = (m: Mode) => {
    setMode(m)
    setLeft(LENGTHS[m])
    setRunning(false)
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-4 flex gap-1 rounded-xl bg-muted p-1">
        {(['focus', 'break'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={cn(
              'rounded-lg px-4 py-1.5 text-xs font-medium capitalize transition',
              mode === m
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {m === 'focus' ? 'Focus · 25m' : 'Break · 5m'}
          </button>
        ))}
      </div>

      <ProgressRing
        value={progress}
        size={200}
        stroke={12}
        colorVar={mode === 'focus' ? 'var(--accent)' : 'var(--success)'}
        label={
          <div className="text-center">
            <div
              className="text-4xl transition-transform duration-1000"
              style={{ transform: `scale(${0.8 + progress / 250})` }}
            >
              {stage}
            </div>
            <div className="mt-1 text-3xl font-bold tabular-nums">
              {mm}:{ss.toString().padStart(2, '0')}
            </div>
          </div>
        }
      />

      <div className="mt-5 flex items-center gap-2">
        <Button
          variant={running ? 'soft' : 'accent'}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Start
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => switchMode(mode)}
          aria-label="Reset"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {grown === 0
          ? 'Focus for 25 minutes to grow your first plant.'
          : `🌳 ${grown} grown today — keep the streak alive.`}
      </p>
    </div>
  )
}
