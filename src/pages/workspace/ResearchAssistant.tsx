import { useState } from 'react'
import { Copy, Plus, Quote, Search, Trash2 } from 'lucide-react'
import { actions, classById, useData } from '#/data/store'
import type { Source, SourceKind } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Badge } from '#/components/ui/Badge'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field, Select } from '#/components/ui/Input'
import { formatCitation, type CiteStyle } from '#/study/writing'
import { cn } from '#/lib/utils'

const KINDS: SourceKind[] = ['book', 'article', 'journal', 'website', 'video']

export function ResearchAssistant() {
  const { sources, classes } = useData()
  const [style, setStyle] = useState<CiteStyle>('MLA')
  const [addOpen, setAddOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const bibliography = sources
    .map((s) => formatCitation(s, style))
    .sort()
    .join('\n\n')

  const copyAll = () => {
    navigator.clipboard?.writeText(bibliography).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className="mx-auto h-full max-w-4xl overflow-y-auto px-4 py-6 lg:px-8">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <Search className="h-4 w-4" /> Research Assistant
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
            {sources.length} source{sources.length === 1 ? '' : 's'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 rounded-xl bg-muted p-1">
            {(['MLA', 'APA'] as CiteStyle[]).map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  style === s
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {s}
              </button>
            ))}
          </div>
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Add source
          </Button>
        </div>
      </header>

      <div className="space-y-3">
        {sources.map((s) => (
          <div key={s.id} className="card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                  <Badge tone="lavender" className="capitalize">
                    {s.kind}
                  </Badge>
                  {s.classId && (
                    <span className="text-xs text-muted-foreground">
                      {classById(classes, s.classId)?.code}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold">{s.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {[s.author, s.year, s.publisher].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button
                onClick={() => actions.removeSource(s.id)}
                aria-label="Delete source"
                className="text-muted-foreground hover:text-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface p-3">
              <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <p className="flex-1 text-xs leading-relaxed">
                {formatCitation(s, style)}
              </p>
              <button
                onClick={() =>
                  navigator.clipboard?.writeText(formatCitation(s, style))
                }
                aria-label="Copy citation"
                className="text-muted-foreground hover:text-foreground"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>

            {s.notes && (
              <p className="mt-2 text-xs italic text-muted-foreground">
                {s.notes}
              </p>
            )}
          </div>
        ))}

        {sources.length === 0 && (
          <div className="card grid place-items-center p-10 text-center">
            <Search className="mb-2 h-8 w-8 text-muted-foreground opacity-40" />
            <p className="text-sm text-muted-foreground">
              Add your first source to build a bibliography.
            </p>
          </div>
        )}
      </div>

      {sources.length > 0 && (
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Works Cited ({style})</h2>
            <Button variant="soft" size="sm" onClick={copyAll}>
              <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy all'}
            </Button>
          </div>
          <pre className="card whitespace-pre-wrap p-4 text-xs leading-relaxed">
            {bibliography}
          </pre>
        </div>
      )}

      <SourceDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        classes={classes}
        onSave={(s) => {
          actions.addSource(s)
          setAddOpen(false)
        }}
      />
    </div>
  )
}

function SourceDialog({
  open,
  onClose,
  onSave,
  classes,
}: {
  open: boolean
  onClose: () => void
  onSave: (s: Omit<Source, 'id'>) => void
  classes: ReturnType<typeof useData>['classes']
}) {
  const [s, setS] = useState<Omit<Source, 'id'>>({
    kind: 'book',
    title: '',
    author: '',
    year: '',
    publisher: '',
    url: '',
    notes: '',
    classId: undefined,
  })
  const set = (patch: Partial<Source>) => setS((p) => ({ ...p, ...patch }))

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add a source"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!s.title.trim()}
            onClick={() => {
              onSave(s)
              setS({
                kind: 'book',
                title: '',
                author: '',
                year: '',
                publisher: '',
                url: '',
                notes: '',
                classId: undefined,
              })
            }}
          >
            Add source
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select
              value={s.kind}
              onChange={(e) => set({ kind: e.target.value as SourceKind })}
            >
              {KINDS.map((k) => (
                <option key={k} value={k} className="capitalize">
                  {k}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Class" hint="optional">
            <Select
              value={s.classId ?? ''}
              onChange={(e) => set({ classId: e.target.value || undefined })}
            >
              <option value="">None</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Title">
          <Input value={s.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Author" hint="Last, First">
            <Input value={s.author} onChange={(e) => set({ author: e.target.value })} />
          </Field>
          <Field label="Year">
            <Input value={s.year} onChange={(e) => set({ year: e.target.value })} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Publisher / Site">
            <Input
              value={s.publisher}
              onChange={(e) => set({ publisher: e.target.value })}
            />
          </Field>
          <Field label="URL" hint="optional">
            <Input value={s.url} onChange={(e) => set({ url: e.target.value })} />
          </Field>
        </div>
        <Field label="Notes" hint="optional">
          <textarea
            value={s.notes}
            onChange={(e) => set({ notes: e.target.value })}
            className="h-20 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </Field>
      </div>
    </Dialog>
  )
}
