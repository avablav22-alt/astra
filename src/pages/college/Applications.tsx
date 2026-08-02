import { useState } from 'react'
import {
  CalendarClock,
  Check,
  Landmark,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { AppStatus, College, CollegeTier } from '#/data/types'
import { contextSummary } from '#/ai/context'
import { generateCollegePlan } from '#/college/plan'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'
import { dueLabel } from '#/lib/format'
import { cn } from '#/lib/utils'

/** Map an AI/heuristic checklist into the College.requirements shape. */
function toRequirements(labels: string[]): College['requirements'] {
  const stamp = Date.now()
  return labels.map((label, i) => ({ id: `rq_${stamp}_${i}`, label, done: false }))
}

const TIER_TONE = { reach: 'danger', target: 'warning', safety: 'success' } as const
const STATUSES: AppStatus[] = ['considering', 'in_progress', 'submitted', 'accepted', 'rejected']

export function Applications() {
  const { colleges } = useData()
  const [open, setOpen] = useState(false)

  const submitted = colleges.filter(
    (c) => c.status === 'submitted' || c.status === 'accepted',
  ).length
  const nextDeadline = colleges
    .filter((c) => c.deadline && new Date(c.deadline).getTime() > Date.now())
    .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())[0]

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Landmark className="h-4 w-4" /> College Command Center
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            {colleges.length} schools · {submitted} submitted
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add school
        </Button>
      </header>

      {nextDeadline && (
        <Card className="mb-5 flex items-center gap-3 p-4 aurora">
          <CalendarClock className="h-5 w-5 text-primary" />
          <div>
            <div className="text-sm font-semibold">
              Next deadline: {nextDeadline.name}
            </div>
            <div className="text-xs text-muted-foreground">
              {dueLabel(nextDeadline.deadline!).text} ·{' '}
              {nextDeadline.requirements.filter((r) => !r.done).length} items left
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {colleges.map((c) => (
          <CollegeCard key={c.id} c={c} />
        ))}
      </div>

      <AddCollegeDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function CollegeCard({ c }: { c: College }) {
  const db = useData()
  const [building, setBuilding] = useState(false)
  const doneCount = c.requirements.filter((r) => r.done).length
  const pct = c.requirements.length
    ? Math.round((doneCount / c.requirements.length) * 100)
    : 0
  const dl = c.deadline ? dueLabel(c.deadline) : null

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge tone={TIER_TONE[c.tier]} className="capitalize">
              {c.tier}
            </Badge>
            {dl && (
              <span
                className={cn(
                  'text-xs',
                  dl.urgent ? 'font-semibold text-danger' : 'text-muted-foreground',
                )}
              >
                {dl.text}
              </span>
            )}
          </div>
          <h3 className="text-base font-semibold">{c.name}</h3>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={c.status}
            onChange={(e) =>
              actions.updateCollege(c.id, { status: e.target.value as AppStatus })
            }
            className="h-8 w-auto text-xs capitalize"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s.replace('_', ' ')}
              </option>
            ))}
          </Select>
          <button
            onClick={() => actions.removeCollege(c.id)}
            aria-label="Remove"
            className="text-muted-foreground hover:text-danger"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Requirements</span>
            <button
              onClick={async () => {
                if (
                  c.requirements.some((r) => r.done) &&
                  !confirm(
                    'Rebuild this checklist with Astra? Any items you already checked off will be reset.',
                  )
                )
                  return
                setBuilding(true)
                const plan = await generateCollegePlan(
                  c.name,
                  c.tier,
                  contextSummary(db),
                )
                actions.updateCollege(c.id, {
                  requirements: toRequirements(plan.requirements),
                  notes: plan.advice || c.notes,
                })
                setBuilding(false)
              }}
              disabled={building}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-primary transition hover:bg-primary/10 disabled:opacity-60"
            >
              {building ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              {building ? 'Building…' : 'Astra checklist'}
            </button>
          </div>
          <span className="font-medium">
            {doneCount}/{c.requirements.length}
          </span>
        </div>
        <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="grid gap-1 sm:grid-cols-2">
          {c.requirements.map((r) => (
            <button
              key={r.id}
              onClick={() => actions.toggleRequirement(c.id, r.id)}
              className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-left text-sm hover:bg-muted/60"
            >
              <span
                className={cn(
                  'grid h-4 w-4 shrink-0 place-items-center rounded border transition',
                  r.done
                    ? 'border-success bg-success text-success-foreground'
                    : 'border-border',
                )}
              >
                {r.done && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={cn(r.done && 'text-muted-foreground line-through')}>
                {r.label}
              </span>
            </button>
          ))}
        </div>
      </div>
      {c.notes && (
        <p className="mt-3 rounded-lg bg-surface p-2.5 text-xs italic text-muted-foreground">
          {c.notes}
        </p>
      )}
    </Card>
  )
}

function AddCollegeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const db = useData()
  const [name, setName] = useState('')
  const [tier, setTier] = useState<CollegeTier>('target')
  const [busy, setBusy] = useState(false)

  async function add() {
    const school = name.trim()
    if (!school) return
    setBusy(true)
    const plan = await generateCollegePlan(school, tier, contextSummary(db))
    actions.addCollege({
      name: school,
      tier,
      status: 'considering',
      requirements: toRequirements(plan.requirements),
      notes: plan.advice || undefined,
    })
    setBusy(false)
    setName('')
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={busy ? () => {} : onClose}
      title="Add a school"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!name.trim() || busy} onClick={add}>
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Building checklist…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Add & build checklist
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="School name">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="e.g. University of Michigan"
            autoFocus
          />
        </Field>
        <Field label="Tier" hint="Reach, target, or safety for your profile.">
          <Select value={tier} onChange={(e) => setTier(e.target.value as CollegeTier)}>
            <option value="reach">Reach</option>
            <option value="target">Target</option>
            <option value="safety">Safety</option>
          </Select>
        </Field>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
          Astra builds a personalized Common App checklist and advice for this
          school when you add it.
        </p>
      </div>
    </Dialog>
  )
}
