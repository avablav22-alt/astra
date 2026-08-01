import { Clock, ListChecks, Sparkles, Target, TrendingUp } from 'lucide-react'
import type { AiCard } from './types'
import { Badge } from '#/components/ui/Badge'
import { minutesLabel } from '#/lib/format'
import { colorVar } from '#/lib/utils'

export function MessageCards({ cards }: { cards: AiCard[] }) {
  return (
    <div className="mt-2 space-y-2">
      {cards.map((card, i) => (
        <CardView key={i} card={card} />
      ))}
    </div>
  )
}

function Shell({
  icon,
  title,
  right,
  children,
}: {
  icon: React.ReactNode
  title: string
  right?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-3.5 py-2 text-xs">
        <span className="text-accent">{icon}</span>
        <span className="font-semibold">{title}</span>
        {right && <span className="ml-auto text-muted-foreground">{right}</span>}
      </div>
      <div className="p-2.5">{children}</div>
    </div>
  )
}

function CardView({ card }: { card: AiCard }) {
  if (card.type === 'plan') {
    return (
      <Shell
        icon={<Sparkles className="h-3.5 w-3.5" />}
        title="Study plan"
        right={minutesLabel(card.usedMinutes)}
      >
        <div className="space-y-1">
          {card.blocks.map((b, i) => (
            <div key={i} className="flex items-center gap-2.5 px-1 py-1 text-sm">
              <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                {b.time}
              </span>
              <span
                className="h-6 w-1 rounded-full"
                style={{ background: colorVar(b.colorIndex) }}
              />
              <span className="min-w-0 flex-1 truncate">{b.title}</span>
              <Badge>{b.classCode}</Badge>
            </div>
          ))}
        </div>
        {card.leftover.length > 0 && (
          <p className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" />
            For later: {card.leftover.slice(0, 3).join(', ')}
            {card.leftover.length > 3 && '…'}
          </p>
        )}
      </Shell>
    )
  }

  if (card.type === 'gradeMath') {
    const tone =
      card.verdict === 'locked'
        ? 'success'
        : card.verdict === 'impossible'
          ? 'danger'
          : card.verdict === 'stretch'
            ? 'warning'
            : 'accent'
    return (
      <Shell
        icon={<Target className="h-3.5 w-3.5" />}
        title={`${card.classCode} → ${card.targetLetter}`}
      >
        <div className="flex items-center gap-4 px-1 py-1">
          <div>
            <div className="text-[11px] text-muted-foreground">
              Need on final
            </div>
            <div className="text-2xl font-bold tabular-nums">
              {card.verdict === 'locked'
                ? '✓'
                : card.verdict === 'impossible'
                  ? '—'
                  : `${card.needed.toFixed(0)}%`}
            </div>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-xs text-muted-foreground">
            <div>
              Current:{' '}
              <span className="font-semibold text-foreground tabular-nums">
                {card.current.toFixed(1)}%
              </span>
            </div>
            <div>
              Final weight:{' '}
              <span className="font-semibold text-foreground">
                {card.finalWeight}%
              </span>
            </div>
          </div>
          <Badge tone={tone} className="ml-auto capitalize">
            {card.verdict}
          </Badge>
        </div>
      </Shell>
    )
  }

  if (card.type === 'priorities') {
    return (
      <Shell icon={<ListChecks className="h-3.5 w-3.5" />} title="Do this, in order">
        <div className="space-y-0.5">
          {card.items.map((it, i) => (
            <div key={i} className="flex items-center gap-2.5 px-1 py-1 text-sm">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-muted text-[10px] font-bold">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">{it.title}</span>
              <span className="text-xs text-muted-foreground">{it.classCode}</span>
              <Badge tone={/today|tomorrow|overdue/i.test(it.due) ? 'danger' : 'neutral'}>
                {it.due}
              </Badge>
            </div>
          ))}
        </div>
      </Shell>
    )
  }

  // grades
  return (
    <Shell
      icon={<TrendingUp className="h-3.5 w-3.5" />}
      title="Grade snapshot"
      right={`${card.weighted.toFixed(2)} GPA`}
    >
      <div className="space-y-0.5">
        {card.rows.map((r) => (
          <div key={r.code} className="flex items-center gap-2.5 px-1 py-1 text-sm">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: colorVar(r.colorIndex) }}
            />
            <span className="min-w-0 flex-1 truncate">{r.code}</span>
            <span className="tabular-nums text-muted-foreground">
              {r.pct == null ? '—' : `${r.pct.toFixed(1)}%`}
            </span>
            <span className="w-8 text-right font-semibold">{r.letter}</span>
          </div>
        ))}
      </div>
    </Shell>
  )
}
