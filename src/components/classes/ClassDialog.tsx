import { useEffect, useState } from 'react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { Input, Field } from '#/components/ui/Input'
import type { Class, Weekday } from '#/data/types'
import { cn, colorVar } from '#/lib/utils'

const WEEK: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type Draft = Omit<Class, 'id'>

const empty: Draft = {
  name: '',
  code: '',
  teacher: '',
  room: '',
  period: '',
  colorIndex: 1,
  credits: 1,
  isAP: false,
  trend: 0,
  meetingDays: ['Mon', 'Wed', 'Fri'],
}

export function ClassDialog({
  open,
  onClose,
  onSave,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSave: (c: Draft) => void
  initial?: Class
}) {
  const [d, setD] = useState<Draft>(empty)

  useEffect(() => {
    if (open) setD(initial ? { ...initial } : empty)
  }, [open, initial])

  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }))
  const valid = d.name.trim().length > 0 && d.code.trim().length > 0

  const toggleDay = (day: Weekday) =>
    set({
      meetingDays: d.meetingDays.includes(day)
        ? d.meetingDays.filter((x) => x !== day)
        : [...d.meetingDays, day],
    })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? 'Edit class' : 'Add a class'}
      description="Grades and categories live inside the class page."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} onClick={() => onSave(d)}>
            {initial ? 'Save changes' : 'Add class'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Class name">
          <Input
            value={d.name}
            autoFocus
            placeholder="AP U.S. History"
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Code">
            <Input
              value={d.code}
              placeholder="APUSH"
              onChange={(e) => set({ code: e.target.value })}
            />
          </Field>
          <Field label="Period / block" hint="optional">
            <Input
              value={d.period ?? ''}
              placeholder="P2"
              onChange={(e) => set({ period: e.target.value })}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Teacher">
            <Input
              value={d.teacher}
              placeholder="Ms. Okafor"
              onChange={(e) => set({ teacher: e.target.value })}
            />
          </Field>
          <Field label="Room" hint="optional">
            <Input
              value={d.room ?? ''}
              placeholder="214"
              onChange={(e) => set({ room: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Color">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Color ${i}`}
                onClick={() => set({ colorIndex: i })}
                className={cn(
                  'h-8 w-8 rounded-full ring-offset-2 ring-offset-card transition',
                  d.colorIndex === i && 'ring-2 ring-ring',
                )}
                style={{ background: colorVar(i) }}
              />
            ))}
          </div>
        </Field>

        <Field label="Meeting days">
          <div className="flex flex-wrap gap-1.5">
            {WEEK.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
                  d.meetingDays.includes(day)
                    ? 'border-primary bg-primary-soft text-primary-soft-foreground'
                    : 'border-border text-muted-foreground hover:bg-muted',
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 items-end gap-3">
          <Field label="Credits">
            <Input
              type="number"
              min={0}
              step={0.5}
              value={d.credits}
              onChange={(e) => set({ credits: Number(e.target.value) })}
            />
          </Field>
          <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-border px-3">
            <input
              type="checkbox"
              checked={d.isAP}
              onChange={(e) => set({ isAP: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-primary)]"
            />
            <span className="text-sm font-medium">AP / Honors (+1.0 GPA)</span>
          </label>
        </div>
      </div>
    </Dialog>
  )
}
