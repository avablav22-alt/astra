import { useEffect, useState } from 'react'

interface Bar {
  label: string
  value: number
  colorVar?: string
}

/** A compact vertical bar chart that grows its bars in on mount. */
export function BarChart({
  data,
  height = 140,
  unit = '',
}: {
  data: Bar[]
  height?: number
  unit?: string
}) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const max = Math.max(1, ...data.map((d) => d.value))

  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d, i) => {
        const h = shown ? (d.value / max) * (height - 24) : 0
        return (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex flex-1 items-end">
              <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                {d.value > 0 ? `${d.value}${unit}` : ''}
              </span>
            </div>
            <div
              className="w-full rounded-t-md"
              style={{
                height: Math.max(2, h),
                background: d.colorVar ?? 'var(--accent)',
                transition: `height 0.7s var(--ease-out-soft) ${i * 0.05}s`,
              }}
            />
            <span className="text-[10px] text-muted-foreground">{d.label}</span>
          </div>
        )
      })}
    </div>
  )
}
