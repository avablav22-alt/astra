import { useState } from 'react'
import { Clock, Plus, Trash2, Trophy } from 'lucide-react'
import { actions, useData } from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field } from '#/components/ui/Input'

export function Activities() {
  const { activities } = useData()
  const [open, setOpen] = useState(false)
  const totalHours = activities.reduce(
    (s, a) => s + (a.hoursPerWeek ?? 0) * (a.weeksPerYear ?? 0) * a.years.length,
    0,
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Trophy className="h-4 w-4" /> Activities
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            {activities.length} activities · ~{totalHours.toLocaleString()} hrs
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </header>

      <div className="space-y-3">
        {activities.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone="lavender">{a.category}</Badge>
                  {a.hoursPerWeek != null && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {a.hoursPerWeek} hr/wk · {a.weeksPerYear} wk/yr
                    </span>
                  )}
                </div>
                <h3 className="text-base font-semibold">{a.name}</h3>
                <p className="text-sm font-medium text-primary">{a.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {a.years.map((y) => (
                    <span
                      key={y}
                      className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                    >
                      Gr {y}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => actions.removeActivity(a.id)}
                  aria-label="Remove"
                  className="text-muted-foreground hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {a.description}
            </p>
          </Card>
        ))}
      </div>

      <AddDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function AddDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [category, setCategory] = useState('')
  const [desc, setDesc] = useState('')
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add an activity"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!name.trim()}
            onClick={() => {
              actions.addActivity({
                name: name.trim(),
                role: role.trim(),
                category: category.trim() || 'General',
                description: desc.trim(),
                years: [11],
              })
              setName('')
              setRole('')
              setCategory('')
              setDesc('')
              onClose()
            }}
          >
            Add
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Activity">
          <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Role">
            <Input value={role} onChange={(e) => setRole(e.target.value)} />
          </Field>
          <Field label="Category">
            <Input value={category} onChange={(e) => setCategory(e.target.value)} />
          </Field>
        </div>
        <Field label="Description">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="h-20 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </Field>
      </div>
    </Dialog>
  )
}
