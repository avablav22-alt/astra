import { useEffect, useState } from 'react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { Input, Field, Select } from '#/components/ui/Input'
import type { GradeCategory, GradeItem } from '#/data/types'

type Draft = Omit<GradeItem, 'id' | 'classId'>

export function GradeItemDialog({
  open,
  onClose,
  onSave,
  categories,
  defaultCategoryId,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSave: (item: Draft) => void
  categories: GradeCategory[]
  defaultCategoryId?: string
  initial?: GradeItem
}) {
  const [d, setD] = useState<Draft>({
    categoryId: defaultCategoryId ?? categories[0]?.id ?? '',
    name: '',
    earned: 0,
    possible: 100,
    date: new Date().toISOString(),
  })

  useEffect(() => {
    if (!open) return
    setD(
      initial
        ? {
            categoryId: initial.categoryId,
            name: initial.name,
            earned: initial.earned,
            possible: initial.possible,
            date: initial.date,
          }
        : {
            categoryId: defaultCategoryId ?? categories[0]?.id ?? '',
            name: '',
            earned: 0,
            possible: 100,
            date: new Date().toISOString(),
          },
    )
  }, [open, initial, defaultCategoryId, categories])

  const set = (patch: Partial<Draft>) => setD((p) => ({ ...p, ...patch }))
  const pct = d.possible > 0 ? (d.earned / d.possible) * 100 : 0
  const valid = d.name.trim() && d.possible > 0 && d.categoryId

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? 'Edit grade' : 'Add a grade'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!valid}
            onClick={() => onSave(d)}
          >
            {initial ? 'Save' : 'Add grade'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Name">
          <Input
            autoFocus
            value={d.name}
            placeholder="Unit 6 Test"
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Category">
          <Select
            value={d.categoryId}
            onChange={(e) => set({ categoryId: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} · {c.weight}%
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <Field label="Points earned">
            <Input
              type="number"
              min={0}
              step="any"
              value={d.earned}
              onChange={(e) => set({ earned: Number(e.target.value) })}
            />
          </Field>
          <span className="pb-2.5 text-lg text-muted-foreground">/</span>
          <Field label="Points possible">
            <Input
              type="number"
              min={0}
              step="any"
              value={d.possible}
              onChange={(e) => set({ possible: Number(e.target.value) })}
            />
          </Field>
        </div>
        <div className="rounded-xl bg-muted px-4 py-2.5 text-center text-sm">
          <span className="text-muted-foreground">This grade: </span>
          <span className="font-bold tabular-nums">{pct.toFixed(1)}%</span>
        </div>
      </div>
    </Dialog>
  )
}
