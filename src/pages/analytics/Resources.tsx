import { useState } from 'react'
import {
  BookMarked,
  ExternalLink,
  FileText,
  Link2,
  PlayCircle,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { ResourceKind } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'
import { colorVar } from '#/lib/utils'

const KIND_ICON: Record<ResourceKind, typeof Link2> = {
  link: Link2,
  video: PlayCircle,
  article: FileText,
  tool: Wrench,
}

export function Resources() {
  const { resources, classes } = useData()
  const [open, setOpen] = useState(false)

  const grouped = classes
    .map((c) => ({ c, items: resources.filter((r) => r.classId === c.id) }))
    .filter((g) => g.items.length > 0)
  const loose = resources.filter((r) => !r.classId)

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8">
      <header className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <BookMarked className="h-4 w-4" /> Resource Library
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            {resources.length} resources
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </header>

      <div className="space-y-6">
        {grouped.map(({ c, items }) => (
          <section key={c.id}>
            <div className="mb-2 flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: colorVar(c.colorIndex) }}
              />
              <h2 className="text-sm font-semibold">{c.name}</h2>
            </div>
            <div className="space-y-2">
              {items.map((r) => (
                <ResourceRow key={r.id} r={r} />
              ))}
            </div>
          </section>
        ))}

        {loose.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold text-muted-foreground">
              General
            </h2>
            <div className="space-y-2">
              {loose.map((r) => (
                <ResourceRow key={r.id} r={r} />
              ))}
            </div>
          </section>
        )}

        {resources.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No resources yet. Save the links and videos that actually help.
          </p>
        )}
      </div>

      <AddDialog open={open} onClose={() => setOpen(false)} classes={classes} />
    </div>
  )
}

function ResourceRow({ r }: { r: ReturnType<typeof useData>['resources'][number] }) {
  const Icon = KIND_ICON[r.kind]
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{r.title}</span>
          <Badge tone="neutral" className="capitalize">
            {r.kind}
          </Badge>
        </div>
        {r.note && (
          <p className="truncate text-xs text-muted-foreground">{r.note}</p>
        )}
      </div>
      <a
        href={r.url}
        target="_blank"
        rel="noreferrer"
        aria-label="Open resource"
        className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-accent"
      >
        <ExternalLink className="h-4 w-4" />
      </a>
      <button
        onClick={() => actions.removeResource(r.id)}
        aria-label="Delete resource"
        className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </Card>
  )
}

function AddDialog({
  open,
  onClose,
  classes,
}: {
  open: boolean
  onClose: () => void
  classes: ReturnType<typeof useData>['classes']
}) {
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [kind, setKind] = useState<ResourceKind>('link')
  const [classId, setClassId] = useState('')
  const [note, setNote] = useState('')

  const save = () => {
    if (!title.trim() || !url.trim()) return
    actions.addResource({
      title: title.trim(),
      url: url.trim(),
      kind,
      classId: classId || undefined,
      note: note.trim() || undefined,
    })
    setTitle('')
    setUrl('')
    setNote('')
    setKind('link')
    setClassId('')
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a resource"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={!title.trim() || !url.trim()}>
            Add
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="URL">
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={kind} onChange={(e) => setKind(e.target.value as ResourceKind)}>
              <option value="link">Link</option>
              <option value="video">Video</option>
              <option value="article">Article</option>
              <option value="tool">Tool</option>
            </Select>
          </Field>
          <Field label="Class" hint="optional">
            <Select value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">None</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Note" hint="optional">
          <Input value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}
