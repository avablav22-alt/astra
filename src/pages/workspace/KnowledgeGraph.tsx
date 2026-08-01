import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Network } from 'lucide-react'
import { useData } from '#/data/store'
import { colorVar } from '#/lib/utils'

interface GNode {
  id: string
  label: string
  kind: 'class' | 'note' | 'deck'
  x: number
  y: number
  r: number
  colorIndex: number
  to?: string
}
interface GEdge {
  from: { x: number; y: number }
  to: { x: number; y: number }
  colorIndex: number
}

/** A deterministic radial layout: classes ring the center, their notes and
 *  decks cluster around them. No physics engine — pure geometry. */
export function KnowledgeGraph() {
  const { classes, notes, decks } = useData()
  const navigate = useNavigate()
  const [hover, setHover] = useState<string | null>(null)

  const W = 900
  const H = 600
  const cx = W / 2
  const cy = H / 2

  const { nodes, edges } = useMemo(() => {
    const nodes: GNode[] = []
    const edges: GEdge[] = []
    const R1 = 190

    const centerNode: GNode = {
      id: 'center',
      label: 'My Studies',
      kind: 'class',
      x: cx,
      y: cy,
      r: 30,
      colorIndex: 1,
    }
    nodes.push(centerNode)

    const N = Math.max(classes.length, 1)
    classes.forEach((c, i) => {
      const angle = (i / N) * Math.PI * 2 - Math.PI / 2
      const x = cx + R1 * Math.cos(angle)
      const y = cy + R1 * Math.sin(angle)
      const classNode: GNode = {
        id: c.id,
        label: c.code,
        kind: 'class',
        x,
        y,
        r: 22,
        colorIndex: c.colorIndex,
        to: `/classes/${c.id}`,
      }
      nodes.push(classNode)
      edges.push({ from: { x: cx, y: cy }, to: { x, y }, colorIndex: c.colorIndex })

      // Leaves for this class: its notes + decks.
      const leaves = [
        ...notes.filter((n) => n.classId === c.id).map((n) => ({
          id: n.id,
          label: n.title,
          kind: 'note' as const,
          to: '/notes',
        })),
        ...decks.filter((d) => d.classId === c.id).map((d) => ({
          id: d.id,
          label: d.title,
          kind: 'deck' as const,
          to: '/study',
        })),
      ]
      const spread = Math.PI / 2.2
      leaves.forEach((leaf, j) => {
        const base = angle
        const off =
          leaves.length === 1 ? 0 : (j / (leaves.length - 1) - 0.5) * spread
        const la = base + off
        const lr = 90
        const lx = x + lr * Math.cos(la)
        const ly = y + lr * Math.sin(la)
        nodes.push({
          id: leaf.id,
          label: leaf.label,
          kind: leaf.kind,
          x: lx,
          y: ly,
          r: 8,
          colorIndex: c.colorIndex,
          to: leaf.to,
        })
        edges.push({ from: { x, y }, to: { x: lx, y: ly }, colorIndex: c.colorIndex })
      })
    })

    return { nodes, edges }
  }, [classes, notes, decks, cx, cy])

  return (
    <div className="flex h-full flex-col px-4 py-4 lg:px-8">
      <div className="mb-2 flex items-center gap-2">
        <Network className="h-4 w-4 text-muted-foreground" />
        <h1 className="text-sm font-semibold">Knowledge graph</h1>
        <span className="text-xs text-muted-foreground">
          Your classes, notes, and decks — connected
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-border bg-surface/40">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-full w-full min-h-[500px]"
          role="img"
          aria-label="Knowledge graph"
        >
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.from.x}
              y1={e.from.y}
              x2={e.to.x}
              y2={e.to.y}
              stroke={colorVar(e.colorIndex)}
              strokeOpacity={0.28}
              strokeWidth={1.5}
            />
          ))}
          {nodes.map((n) => {
            const active = hover === n.id
            return (
              <g
                key={n.id}
                transform={`translate(${n.x},${n.y})`}
                className={n.to ? 'cursor-pointer' : ''}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => n.to && navigate(n.to)}
              >
                <circle
                  r={active ? n.r + 3 : n.r}
                  fill={
                    n.kind === 'class'
                      ? colorVar(n.colorIndex)
                      : 'var(--card)'
                  }
                  stroke={colorVar(n.colorIndex)}
                  strokeWidth={n.kind === 'class' ? 0 : 2}
                  style={{ transition: 'r 0.15s ease' }}
                />
                <text
                  y={n.kind === 'class' ? 0 : n.r + 12}
                  textAnchor="middle"
                  dominantBaseline={n.kind === 'class' ? 'central' : 'auto'}
                  className="pointer-events-none select-none"
                  fontSize={n.kind === 'class' ? (n.id === 'center' ? 11 : 10) : 9}
                  fontWeight={n.kind === 'class' ? 700 : 500}
                  fill={
                    n.kind === 'class'
                      ? 'var(--primary-foreground)'
                      : 'var(--foreground)'
                  }
                >
                  {n.label.length > 18 ? n.label.slice(0, 17) + '…' : n.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <Legend swatch="fill" label="Class" />
        <Legend swatch="ring" label="Note / deck" />
        <span>Click a node to open it.</span>
      </div>
    </div>
  )
}

function Legend({ swatch, label }: { swatch: 'fill' | 'ring'; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="h-3 w-3 rounded-full"
        style={
          swatch === 'fill'
            ? { background: 'var(--primary)' }
            : { border: '2px solid var(--primary)' }
        }
      />
      {label}
    </span>
  )
}
