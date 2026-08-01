import { useEffect, useRef, useState } from 'react'

interface Point {
  label: string
  value: number
}

interface TrendChartProps {
  data: Point[]
  min?: number
  max?: number
  colorVar?: string
  height?: number
}

/** A compact area/line chart that draws itself in on mount. Pure SVG, no deps. */
export function TrendChart({
  data,
  min,
  max,
  colorVar = 'var(--color-accent)',
  height = 120,
}: TrendChartProps) {
  const width = 320
  const pad = 8
  const lo = min ?? Math.min(...data.map((d) => d.value))
  const hi = max ?? Math.max(...data.map((d) => d.value))
  const span = hi - lo || 1

  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (width - pad * 2)
    const y = pad + (1 - (d.value - lo) / span) * (height - pad * 2)
    return { x, y }
  })

  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
  const area = `${line} L${pts[pts.length - 1].x},${height - pad} L${pts[0].x},${
    height - pad
  } Z`

  const pathRef = useRef<SVGPathElement>(null)
  const [len, setLen] = useState(600)
  useEffect(() => {
    if (pathRef.current) setLen(pathRef.current.getTotalLength())
  }, [line])

  const gid = `grad-${colorVar.replace(/[^a-z0-9]/gi, '')}`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label="Trend chart"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colorVar} stopOpacity="0.22" />
          <stop offset="100%" stopColor={colorVar} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} className="animate-[fade-in_1s_ease]" />
      <path
        ref={pathRef}
        d={line}
        fill="none"
        stroke={colorVar}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: len,
          strokeDashoffset: 0,
          animation: 'draw 1.2s var(--ease-out-soft) both',
          // @ts-expect-error custom prop consumed by the keyframe
          '--draw-length': len,
        }}
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === pts.length - 1 ? 3.5 : 2}
          fill={colorVar}
          className="animate-[scale-in_0.4s_ease_both]"
          style={{ animationDelay: `${0.6 + i * 0.06}s` }}
        />
      ))}
    </svg>
  )
}
