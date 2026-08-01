import { useState } from 'react'
import { CalendarClock, Check, Landmark, Plus, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { AppStatus, College, CollegeTier } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'
import { dueLabel } from '#/lib/format'
import { cn } from '#/lib/utils'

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
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>Requirements</span>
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
  const [name, setName] = useState('')
  const [tier, setTier] = useState<CollegeTier>('target')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a school"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!name.trim()}
            onClick={() => {
              actions.addCollege({
                name: name.trim(),
                tier,
                status: 'considering',
                requirements: [
                  { id: `rq_${Date.now()}a`, label: 'Application', done: false },
                  { id: `rq_${Date.now()}b`, label: 'Essays', done: false },
                  { id: `rq_${Date.now()}c`, label: 'Letters of rec', done: false },
                  { id: `rq_${Date.now()}d`, label: 'Transcript', done: false },
                ],
              })
              setName('')
              onClose()
            }}
          >
            Add
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="School name">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </Field>
        <Field label="Tier">
          <Select value={tier} onChange={(e) => setTier(e.target.value as CollegeTier)}>
            <option value="reach">Reach</option>
            <option value="target">Target</option>
            <option value="safety">Safety</option>
          </Select>
        </Field>
      </div>
    </Dialog>
  )
}
