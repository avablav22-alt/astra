import { useState } from 'react'
import { BookOpen, Highlighter, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { actions, classById, uid, useData } from '#/data/store'
import type { Reading } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Badge } from '#/components/ui/Badge'
import { Dialog } from '#/components/ui/Dialog'
import { Input, Field } from '#/components/ui/Input'
import { cn, colorVar } from '#/lib/utils'

/** Wrap any highlighted substrings in <mark>. */
function renderParagraph(text: string, highlights: string[]) {
  if (highlights.length === 0) return text
  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (escaped.length === 0) return text
  const re = new RegExp(`(${escaped.join('|')})`, 'g')
  return text.split(re).map((part, i) =>
    highlights.includes(part) ? (
      <mark
        key={i}
        className="rounded bg-warning-soft px-0.5 text-warning-soft-foreground"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

export function ReadingMode() {
  const { readings, classes } = useData()
  const [selectedId, setSelectedId] = useState<string | null>(
    readings[0]?.id ?? null,
  )
  const [addOpen, setAddOpen] = useState(false)
  const reading = readings.find((r) => r.id === selectedId) ?? null

  const highlightSelection = () => {
    if (!reading) return
    const sel = window.getSelection()?.toString().trim()
    if (!sel || sel.length < 3 || !reading.content.includes(sel)) return
    actions.updateReading(reading.id, {
      highlights: [
        ...reading.highlights,
        { id: uid('hl'), text: sel, colorIndex: 4 },
      ],
    })
    window.getSelection()?.removeAllRanges()
  }

  const removeHighlight = (hid: string) => {
    if (!reading) return
    actions.updateReading(reading.id, {
      highlights: reading.highlights.filter((h) => h.id !== hid),
    })
  }

  return (
    <div className="mx-auto flex h-full max-w-6xl gap-4 px-4 py-4 lg:px-8">
      {/* List */}
      <aside className="flex w-56 shrink-0 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <BookOpen className="h-4 w-4" /> Reading
          </span>
          <Button variant="soft" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {readings.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              className={cn(
                'w-full rounded-xl border p-3 text-left transition',
                selectedId === r.id
                  ? 'border-primary bg-primary-soft/40'
                  : 'border-transparent hover:bg-muted/60',
              )}
            >
              <div className="truncate text-sm font-medium">{r.title}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {r.highlights.length} highlights
              </div>
            </button>
          ))}
          {readings.length === 0 && (
            <p className="p-3 text-center text-xs text-muted-foreground">
              Add an article to read.
            </p>
          )}
        </div>
      </aside>

      {/* Reader */}
      <div className="min-w-0 flex-1 overflow-y-auto">
        {reading ? (
          <div className="mx-auto max-w-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                {reading.classId && (
                  <Badge
                    tone="neutral"
                    className="mb-1"
                    style={{
                      color: colorVar(
                        classById(classes, reading.classId)?.colorIndex ?? 1,
                      ),
                    }}
                  >
                    {classById(classes, reading.classId)?.code}
                  </Badge>
                )}
                <h1 className="text-2xl font-bold tracking-tight">
                  {reading.title}
                </h1>
                {reading.source && (
                  <p className="text-sm text-muted-foreground">{reading.source}</p>
                )}
              </div>
              <Button variant="accent" size="sm" onClick={highlightSelection}>
                <Highlighter className="h-3.5 w-3.5" /> Highlight
              </Button>
            </div>

            <article className="space-y-4 text-[15px] leading-8">
              {reading.content.split(/\n\s*\n/).map((p, i) => (
                <p key={i}>
                  {renderParagraph(
                    p,
                    reading.highlights.map((h) => h.text),
                  )}
                </p>
              ))}
            </article>

            {reading.highlights.length > 0 && (
              <div className="mt-8 rounded-2xl border border-border p-4">
                <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-accent" /> Your highlights
                </div>
                <div className="space-y-2">
                  {reading.highlights.map((h) => (
                    <HighlightRow
                      key={h.id}
                      text={h.text}
                      onRemove={() => removeHighlight(h.id)}
                    />
                  ))}
                </div>
              </div>
            )}
            <p className="mt-3 text-xs text-subtle">
              Select any text and tap Highlight to save it. Highlights turn into
              study notes.
            </p>
          </div>
        ) : (
          <Empty onAdd={() => setAddOpen(true)} />
        )}
      </div>

      <AddReadingDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(r) => {
          const created = actions.addReading(r)
          setSelectedId(created.id)
          setAddOpen(false)
        }}
      />
    </div>
  )
}

function HighlightRow({
  text,
  onRemove,
}: {
  text: string
  onRemove: () => void
}) {
  const [explained, setExplained] = useState(false)
  const gist = text.split(/(?<=[.!?])\s/)[0]
  const terms = Array.from(
    new Set((text.match(/\b[A-Z][a-z]{3,}(?:\s[A-Z][a-z]+)?/g) || []).slice(0, 4)),
  )
  return (
    <div className="rounded-xl bg-surface p-3">
      <div className="flex items-start gap-2">
        <span className="mt-1 h-3 w-1 shrink-0 rounded-full bg-warning" />
        <p className="flex-1 text-sm italic">“{text}”</p>
        <button
          onClick={onRemove}
          aria-label="Remove"
          className="text-muted-foreground hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-2 pl-3">
        <button
          onClick={() => setExplained((e) => !e)}
          className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
        >
          <Sparkles className="h-3 w-3" /> {explained ? 'Hide' : 'Explain'}
        </button>
      </div>
      {explained && (
        <div className="mt-1 rounded-lg bg-card p-2.5 pl-3 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Gist: </span>
          {gist}
          {terms.length > 0 && (
            <div className="mt-1">
              Key terms: {terms.join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Empty({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="grid h-full place-items-center text-center text-muted-foreground">
      <div>
        <BookOpen className="mx-auto mb-2 h-8 w-8 opacity-40" />
        <p className="mb-3 text-sm">Add an article or passage to read.</p>
        <Button variant="soft" onClick={onAdd}>
          <Plus className="h-4 w-4" /> Add reading
        </Button>
      </div>
    </div>
  )
}

function AddReadingDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  onAdd: (r: Omit<Reading, 'id'>) => void
}) {
  const [title, setTitle] = useState('')
  const [source, setSource] = useState('')
  const [content, setContent] = useState('')
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add reading"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" /> Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!title.trim() || content.trim().length < 20}
            onClick={() => {
              onAdd({
                title: title.trim(),
                source: source.trim() || undefined,
                content: content.trim(),
                highlights: [],
                createdAt: new Date().toISOString(),
              })
              setTitle('')
              setSource('')
              setContent('')
            }}
          >
            Add
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Field label="Title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Source" hint="optional">
          <Input value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
        <Field label="Text">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste the article or passage…"
            className="h-40 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </Field>
      </div>
    </Dialog>
  )
}
