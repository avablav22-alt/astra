import { useState } from 'react'
import { Award, Milestone as MilestoneIcon, Plus, Sparkles, Star, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { MilestoneKind } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'

const KIND_META: Record<MilestoneKind, { color: number; icon: typeof Star }> = {
  academic: { color: 2, icon: Sparkles },
  leadership: { color: 1, icon: Star },
  personal: { color: 5, icon: MilestoneIcon },
  award: { color: 4, icon: Award },
  project: { color: 3, icon: Sparkles },
}

export function GrowthTimeline() {
  const { milestones } = useData()
  const [open, setOpen] = useState(false)
  const sorted = [...milestones].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <MilestoneIcon className="h-4 w-4" /> Growth Timeline
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            Your story, over time
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </header>

      <div className="relative pl-8">
        <div className="absolute bottom-2 left-3 top-2 w-px bg-border" />
        <div className="space-y-6">
          {sorted.map((m) => {
            const meta = KIND_META[m.kind]
            const Icon = meta.icon
            return (
              <div key={m.id} className="relative">
                <div
                  className="absolute -left-[1.35rem] top-0.5 grid h-6 w-6 place-items-center rounded-full text-white ring-4 ring-background"
                  style={{ background: `var(--chart-${meta.color})` }}
                >
                  <Icon className="h-3 w-3" />
                </div>
                <div className="group card p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      {new Date(m.date).toLocaleDateString([], {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <button
                      onClick={() => actions.removeMilestone(m.id)}
                      aria-label="Remove"
                      className="text-muted-foreground opacity-0 transition hover:text-danger group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <h3 className="mt-0.5 text-sm font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {m.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <AddDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function AddDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [kind, setKind] = useState<MilestoneKind>('academic')
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a milestone"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!title.trim()}
            onClick={() => {
              actions.addMilestone({
                title: title.trim(),
                description: desc.trim(),
                kind,
                date: new Date().toISOString(),
              })
              setTitle('')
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
        <Field label="Title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </Field>
        <Field label="What happened?">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="h-20 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </Field>
        <Field label="Type">
          <Select value={kind} onChange={(e) => setKind(e.target.value as MilestoneKind)}>
            <option value="academic">Academic</option>
            <option value="leadership">Leadership</option>
            <option value="award">Award</option>
            <option value="project">Project</option>
            <option value="personal">Personal</option>
          </Select>
        </Field>
      </div>
    </Dialog>
  )
}
