import { useEffect, useState } from 'react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { Input, Field, Select } from '#/components/ui/Input'
import type { Assignment, Class } from '#/data/types'

type Draft = Omit<Assignment, 'id'>

function toLocalInput(iso: string): string {
  // Format an ISO string for a <input type="datetime-local">.
  const d = new Date(iso)
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60000)
  return local.toISOString().slice(0, 16)
}

function defaultDue(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(23, 59, 0, 0)
  return d.toISOString()
}

export function AssignmentDialog({
  open,
  onClose,
  onSave,
  classes,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSave: (a: Draft) => void
  classes: Class[]
  initial?: Assignment
}) {
  const make = (): Draft => ({
    classId: initial?.classId ?? classes[0]?.id ?? '',
    title: initial?.title ?? '',
    dueDate: initial?.dueDate ?? defaultDue(),
    status: initial?.status ?? 'todo',
    estMinutes: initial?.estMinutes ?? 60,
    weightHint: initial?.weightHint ?? 'medium',
    pointsPossible: initial?.pointsPossible,
    categoryId: initial?.categoryId,
  })
  const [d, setD] = useState<Draft>(make)

  useEffect(() => {
    if (open) setD(make())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  const set = (patch: Partial<Draft>) => setD((p) => ({ ...p, ...patch }))
  const valid = d.title.trim() && d.classId

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? 'Edit assignment' : 'New assignment'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} onClick={() => onSave(d)}>
            {initial ? 'Save' : 'Add assignment'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Title">
          <Input
            autoFocus
            value={d.title}
            placeholder="Lab report: Enzyme kinetics"
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Class">
            <Select
              value={d.classId}
              onChange={(e) => set({ classId: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Due">
            <Input
              type="datetime-local"
              value={toLocalInput(d.dueDate)}
              onChange={(e) =>
                set({ dueDate: new Date(e.target.value).toISOString() })
              }
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Grade impact">
            <Select
              value={d.weightHint}
              onChange={(e) =>
                set({ weightHint: e.target.value as Draft['weightHint'] })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </Field>
          <Field label="Estimated time" hint="minutes · 0 for a test">
            <Input
              type="number"
              min={0}
              step={5}
              value={d.estMinutes}
              onChange={(e) => set({ estMinutes: Number(e.target.value) })}
            />
          </Field>
        </div>
      </div>
    </Dialog>
  )
}
