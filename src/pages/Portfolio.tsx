import { useState } from 'react'
import {
  Code2,
  ExternalLink,
  FolderKanban,
  Image,
  PenLine,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { PortfolioKind } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'

const KIND_ICON: Record<PortfolioKind, typeof Code2> = {
  project: Sparkles,
  writing: PenLine,
  art: Image,
  code: Code2,
  other: FolderKanban,
}

export function Portfolio() {
  const { portfolio, student } = useData()
  const [open, setOpen] = useState(false)

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FolderKanban className="h-4 w-4" /> Portfolio
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
            {student.name.split(' ')[0]}'s work
          </h1>
        </div>
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Add project
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {portfolio.map((p) => {
          const Icon = KIND_ICON[p.kind]
          return (
            <Card key={p.id} hover className="group flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <button
                  onClick={() => actions.removePortfolio(p.id)}
                  aria-label="Remove"
                  className="text-muted-foreground opacity-0 transition hover:text-danger group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="text-sm font-semibold">{p.title}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
                {p.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge tone="lavender" className="capitalize">
                  {p.kind}
                </Badge>
                {p.tags.slice(0, 2).map((t) => (
                  <span
                    key={t}
                    className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
                {p.url && (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-auto flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </Card>
          )
        })}

        <button
          onClick={() => setOpen(true)}
          className="grid min-h-[180px] place-items-center rounded-3xl border-2 border-dashed border-border text-muted-foreground transition hover:border-primary hover:text-primary"
        >
          <span className="flex flex-col items-center gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-muted">
              <Plus className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium">Add a project</span>
          </span>
        </button>
      </div>

      <AddDialog open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

function AddDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [kind, setKind] = useState<PortfolioKind>('project')
  const [url, setUrl] = useState('')
  const [tags, setTags] = useState('')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add to portfolio"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!title.trim()}
            onClick={() => {
              actions.addPortfolio({
                title: title.trim(),
                description: desc.trim(),
                kind,
                url: url.trim() || undefined,
                tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
              })
              setTitle('')
              setDesc('')
              setUrl('')
              setTags('')
              setKind('project')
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
        <Field label="Description">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="h-20 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={kind} onChange={(e) => setKind(e.target.value as PortfolioKind)}>
              <option value="project">Project</option>
              <option value="code">Code</option>
              <option value="writing">Writing</option>
              <option value="art">Art</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="URL" hint="optional">
            <Input value={url} onChange={(e) => setUrl(e.target.value)} />
          </Field>
        </div>
        <Field label="Tags" hint="comma separated">
          <Input value={tags} onChange={(e) => setTags(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}
