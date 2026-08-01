import { useEffect, useState } from 'react'
import { cn } from '#/lib/utils'

interface ProgressRingProps {
  value: number // 0–100
  size?: number
  stroke?: number
  colorVar?: string // e.g. 'var(--color-chart-1)'
  trackVar?: string
  label?: React.ReactNode
  className?: string
}

/** An animated circular progress ring. Fills on mount for the "graphs build
 *  themselves" feel; respects prefers-reduced-motion via the CSS transition. */
export function ProgressRing({
  value,
  size = 72,
  stroke = 7,
  colorVar = 'var(--color-primary)',
  trackVar = 'var(--color-muted)',
  label,
  className,
}: ProgressRingProps) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value])

  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (Math.max(0, Math.min(100, shown)) / 100) * c

  return (
    <div
      className={cn('relative grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackVar}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colorVar}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s var(--ease-out-soft)' }}
        />
      </svg>
      {label != null && (
        <div className="absolute inset-0 grid place-items-center text-center">
          {label}
        </div>
      )}
    </div>
  )
}
