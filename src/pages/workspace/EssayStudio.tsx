import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Info,
  Lightbulb,
  Plus,
  PenLine,
  Trash2,
  X,
} from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { Essay } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'
import { analyzeEssay, type Feedback } from '#/study/writing'
import { cn } from '#/lib/utils'

export function EssayStudio() {
  const { essays, classes } = useData()
  const [selectedId, setSelectedId] = useState<string | null>(
    essays[0]?.id ?? null,
  )
  const essay = essays.find((e) => e.id === selectedId) ?? null

  const newEssay = () => {
    const e = actions.addEssay({
      title: 'Untitled essay',
      thesis: '',
      outline: ['Introduction', 'Body paragraph', 'Conclusion'],
      body: '',
      updatedAt: new Date().toISOString(),
    })
    setSelectedId(e.id)
  }

  return (
    <div className="mx-auto flex h-full max-w-6xl gap-4 px-4 py-4 lg:px-8">
      <aside className="flex w-52 shrink-0 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <PenLine className="h-4 w-4" /> Essays
          </span>
          <Button variant="soft" size="sm" onClick={newEssay}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {essays.map((e) => (
            <button
              key={e.id}
              onClick={() => setSelectedId(e.id)}
              className={cn(
                'w-full rounded-xl border p-3 text-left transition',
                selectedId === e.id
                  ? 'border-primary bg-primary-soft/40'
                  : 'border-transparent hover:bg-muted/60',
              )}
            >
              <div className="truncate text-sm font-medium">{e.title}</div>
              <div className="mt-0.5 truncate text-xs text-muted-foreground">
                {e.body.split(/\s+/).filter(Boolean).length} words
              </div>
            </button>
          ))}
        </div>
      </aside>

      {essay ? (
        <Editor
          key={essay.id}
          essay={essay}
          classes={classes}
          onDelete={() => {
            actions.removeEssay(essay.id)
            setSelectedId(essays.find((e) => e.id !== essay.id)?.id ?? null)
          }}
        />
      ) : (
        <div className="grid flex-1 place-items-center text-center text-muted-foreground">
          <div>
            <PenLine className="mx-auto mb-2 h-8 w-8 opacity-40" />
            <Button variant="soft" onClick={newEssay} className="mt-2">
              <Plus className="h-4 w-4" /> New essay
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Editor({
  essay,
  classes,
  onDelete,
}: {
  essay: Essay
  classes: ReturnType<typeof useData>['classes']
  onDelete: () => void
}) {
  const [title, setTitle] = useState(essay.title)
  const [thesis, setThesis] = useState(essay.thesis)
  const [outline, setOutline] = useState(essay.outline)
  const [body, setBody] = useState(essay.body)
  const [classId, setClassId] = useState(essay.classId ?? '')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      actions.updateEssay(essay.id, {
        title,
        thesis,
        outline,
        body,
        classId: classId || undefined,
      })
    }, 500)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, thesis, outline, body, classId])

  const analysis = useMemo(
    () => analyzeEssay({ ...essay, title, thesis, outline, body }),
    [title, thesis, outline, body, essay],
  )

  return (
    <>
      <div className="min-w-0 flex-1 overflow-y-auto pr-1">
        <div className="mb-3 flex items-center gap-2">
          <Select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="h-9 w-auto"
          >
            <option value="">No class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </Select>
          <button
            onClick={onDelete}
            aria-label="Delete essay"
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Essay title"
          className="w-full bg-transparent text-2xl font-bold tracking-tight outline-none placeholder:text-muted-foreground"
        />

        <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-subtle">
          Thesis
        </label>
        <textarea
          value={thesis}
          onChange={(e) => setThesis(e.target.value)}
          placeholder="State your arguable claim in one or two sentences…"
          className="mt-1 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          rows={2}
        />

        <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-subtle">
          Outline
        </label>
        <div className="mt-1 space-y-1.5">
          {outline.map((o, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-muted text-[10px] font-bold">
                {i + 1}
              </span>
              <input
                value={o}
                onChange={(e) => {
                  const next = [...outline]
                  next[i] = e.target.value
                  setOutline(next)
                }}
                className="flex-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm outline-none focus:border-ring"
              />
              <button
                onClick={() => setOutline(outline.filter((_, j) => j !== i))}
                aria-label="Remove"
                className="text-muted-foreground hover:text-danger"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            onClick={() => setOutline([...outline, ''])}
            className="flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            <Plus className="h-3 w-3" /> Add section
          </button>
        </div>

        <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-subtle">
          Draft
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your draft here…"
          className="mt-1 min-h-64 w-full resize-none rounded-xl border border-border bg-card p-4 text-sm leading-relaxed outline-none focus:border-ring"
        />
      </div>

      {/* Feedback */}
      <aside className="hidden w-72 shrink-0 overflow-y-auto lg:block">
        <div className="card p-4">
          <h3 className="mb-3 text-sm font-semibold">AI feedback</h3>
          <div className="mb-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Words" value={analysis.stats.words} />
            <Stat label="Sentences" value={analysis.stats.sentences} />
            <Stat label="Avg len" value={analysis.stats.avgSentence} />
          </div>
          <div className="space-y-2">
            {analysis.feedback.map((f, i) => (
              <FeedbackItem key={i} f={f} />
            ))}
          </div>
          <p className="mt-3 text-[11px] text-subtle">
            Astra critiques structure and clarity — it never writes the essay for
            you.
          </p>
        </div>
      </aside>
    </>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-muted py-2">
      <div className="text-lg font-bold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
    </div>
  )
}

function FeedbackItem({ f }: { f: Feedback }) {
  const cfg = {
    good: { icon: CheckCircle2, cls: 'text-success' },
    warn: { icon: Info, cls: 'text-warning-soft-foreground' },
    tip: { icon: Lightbulb, cls: 'text-accent' },
  }[f.tone]
  const Icon = cfg.icon
  return (
    <div className="rounded-xl border border-border p-2.5">
      <div className="flex items-center gap-1.5">
        <Icon className={cn('h-3.5 w-3.5', cfg.cls)} />
        <span className="text-xs font-semibold">{f.title}</span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {f.detail}
      </p>
    </div>
  )
}
