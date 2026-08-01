import { useMemo, useState } from 'react'
import { Sparkles, Clock, Coffee } from 'lucide-react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { actions, classById, planStudySessions, useData } from '#/data/store'
import { minutesLabel, timeOfDay } from '#/lib/format'
import { colorVar } from '#/lib/utils'

function nextHalfHour(): string {
  const d = new Date()
  d.setMinutes(d.getMinutes() > 30 ? 60 : 30, 0, 0)
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16)
}

export function PlannerDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const data = useData()
  const [hours, setHours] = useState(3)
  const [startLocal, setStartLocal] = useState(nextHalfHour)

  const plan = useMemo(() => {
    if (!open) return null
    return planStudySessions(data, {
      start: new Date(startLocal),
      availableMinutes: Math.round(hours * 60),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hours, startLocal, data.assignments])

  const apply = () => {
    if (!plan) return
    actions.clearStudyBlocks()
    actions.addEvents(plan.blocks)
    onClose()
  }

  const studyBlocks = plan?.blocks.filter((b) => b.kind === 'study') ?? []

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Plan my time"
      description="Tell Astra how long you've got — it builds the smartest plan."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!plan || studyBlocks.length === 0}
            onClick={apply}
          >
            <Sparkles className="h-4 w-4" /> Add {studyBlocks.length} blocks
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              I have…
            </span>
            <div className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full bg-transparent text-sm tabular-nums outline-none"
              />
              <span className="text-sm text-muted-foreground">hours</span>
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Starting
            </span>
            <input
              type="datetime-local"
              value={startLocal}
              onChange={(e) => setStartLocal(e.target.value)}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none focus:border-ring"
            />
          </label>
        </div>

        {/* Preview */}
        {plan && studyBlocks.length > 0 ? (
          <div className="rounded-2xl border border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-accent">
                <Sparkles className="h-3.5 w-3.5" /> Suggested plan
              </span>
              <span className="text-muted-foreground">
                {minutesLabel(plan.usedMinutes)} focused ·{' '}
                {plan.covered.length} tasks
              </span>
            </div>
            <div className="max-h-56 space-y-1 overflow-y-auto p-2">
              {studyBlocks.map((b, i) => {
                const col = colorVar(
                  classById(data.classes, b.classId)?.colorIndex ?? 1,
                )
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 rounded-lg px-2 py-1.5"
                  >
                    <span className="w-24 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                      {timeOfDay(b.start)}–{timeOfDay(b.end)}
                    </span>
                    <span
                      className="h-6 w-1 rounded-full"
                      style={{ background: col }}
                    />
                    <span className="truncate text-sm">
                      {b.title.replace('Study · ', '')}
                    </span>
                  </div>
                )
              })}
            </div>
            {plan.leftover.length > 0 && (
              <div className="flex items-start gap-1.5 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
                <Coffee className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  Won't fit today: {plan.leftover.slice(0, 3).join(', ')}
                  {plan.leftover.length > 3 && '…'} — plan another block soon.
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            Nothing to schedule — you're all caught up, or add some assignments
            first.
          </p>
        )}
        <p className="text-[11px] text-subtle">
          Applying replaces today's existing study blocks. Blocks are 50 minutes
          with 10-minute breaks, ordered by priority.
        </p>
      </div>
    </Dialog>
  )
}
