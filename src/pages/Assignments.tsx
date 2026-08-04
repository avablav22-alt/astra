import { useMemo, useState } from 'react'
import {
  Check,
  CircleDashed,
  Clock,
  ListChecks,
  Loader,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  actions,
  classById,
  priorityScore,
  useData,
} from '#/data/store'
import type { Assignment } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'
import { AssignmentDialog } from '#/components/assignments/AssignmentDialog'
import { ImportDialog } from '#/components/assignments/ImportDialog'
import { dueLabel, minutesLabel } from '#/lib/format'
import { cn, colorTint, colorVar } from '#/lib/utils'

type Filter = 'open' | 'done' | 'all'
type Sort = 'priority' | 'due'

export function Assignments() {
  const data = useData()
  const { assignments, classes } = data
  const [filter, setFilter] = useState<Filter>('open')
  const [sort, setSort] = useState<Sort>('priority')
  const [quick, setQuick] = useState('')
  const [quickClass, setQuickClass] = useState(classes[0]?.id ?? '')
  const [dialog, setDialog] = useState<{ open: boolean; initial?: Assignment }>(
    { open: false },
  )
  const [importOpen, setImportOpen] = useState(false)

  const rows = useMemo(() => {
    const withScore = assignments.map((a) => ({
      ...a,
      score: priorityScore(a, data),
    }))
    const filtered = withScore.filter((a) => {
      const done = a.status === 'done' || a.status === 'graded'
      return filter === 'all' ? true : filter === 'done' ? done : !done
    })
    filtered.sort((a, b) =>
      sort === 'priority'
        ? b.score - a.score
        : new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    )
    return filtered
  }, [assignments, data, filter, sort])

  const openCount = assignments.filter(
    (a) => a.status !== 'done' && a.status !== 'graded',
  ).length

  const addQuick = () => {
    if (!quick.trim() || !quickClass) return
    const due = new Date()
    due.setDate(due.getDate() + 1)
    due.setHours(23, 59, 0, 0)
    actions.addAssignment({
      classId: quickClass,
      title: quick.trim(),
      dueDate: due.toISOString(),
      status: 'todo',
      estMinutes: 45,
      weightHint: 'medium',
    })
    setQuick('')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <ListChecks className="h-4 w-4" /> Assignments
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
            {openCount} open across {classes.length} classes
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="soft" onClick={() => setImportOpen(true)}>
            <Sparkles className="h-4 w-4" /> Import & sort
          </Button>
          <Button variant="primary" onClick={() => setDialog({ open: true })}>
            <Plus className="h-4 w-4" /> New assignment
          </Button>
        </div>
      </header>

      {/* Quick add */}
      <Card className="mb-4 p-2">
        <div className="flex flex-wrap items-center gap-2">
          <Plus className="ml-1.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addQuick()}
            placeholder="Quick add an assignment…"
            className="h-9 min-w-[12rem] flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Select
            value={quickClass}
            onChange={(e) => setQuickClass(e.target.value)}
            className="h-9 w-auto"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code}
              </option>
            ))}
          </Select>
          <Button variant="soft" size="sm" onClick={addQuick} disabled={!quick.trim()}>
            Add
          </Button>
        </div>
      </Card>

      {/* Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-xl bg-muted p-1">
          {(['open', 'done', 'all'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition',
                filter === f
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Sort by
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="h-8 w-auto py-0 text-xs"
          >
            <option value="priority">Priority</option>
            <option value="due">Due date</option>
          </Select>
        </label>
      </div>

      {/* List */}
      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            {filter === 'done'
              ? 'Nothing completed yet.'
              : 'All clear — no open assignments. 🎉'}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {rows.map((a) => (
              <Row
                key={a.id}
                a={a}
                score={a.score}
                color={colorVar(classById(classes, a.classId)?.colorIndex ?? 1)}
                classCode={classById(classes, a.classId)?.code ?? ''}
                colorIdx={classById(classes, a.classId)?.colorIndex ?? 1}
                onEdit={() => setDialog({ open: true, initial: a })}
              />
            ))}
          </div>
        )}
      </Card>

      <AssignmentDialog
        open={dialog.open}
        onClose={() => setDialog({ open: false })}
        classes={classes}
        initial={dialog.initial}
        onSave={(payload) => {
          if (dialog.initial) actions.updateAssignment(dialog.initial.id, payload)
          else actions.addAssignment(payload)
          setDialog({ open: false })
        }}
      />
      <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}

function Row({
  a,
  score,
  color,
  classCode,
  colorIdx,
  onEdit,
}: {
  a: Assignment
  score: number
  color: string
  classCode: string
  colorIdx: number
  onEdit: () => void
}) {
  const done = a.status === 'done' || a.status === 'graded'
  const due = dueLabel(a.dueDate)

  return (
    <div className="group flex items-center gap-3 px-4 py-3 transition hover:bg-muted/40">
      {/* Complete toggle */}
      <button
        onClick={() => actions.setAssignmentDone(a.id, !done)}
        aria-label={done ? 'Mark as not done' : 'Mark as done'}
        className={cn(
          'grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition',
          done
            ? 'border-success bg-success text-success-foreground'
            : 'border-border hover:border-success',
        )}
      >
        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </button>

      {/* Priority score */}
      {!done && (
        <span
          className="hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold tabular-nums sm:grid"
          style={{ background: colorTint(colorIdx), color }}
          title={`Priority score ${score}`}
        >
          {score}
        </span>
      )}

      {/* Title + meta */}
      <button onClick={onEdit} className="min-w-0 flex-1 text-left">
        <div
          className={cn(
            'truncate text-sm font-medium',
            done && 'text-muted-foreground line-through',
          )}
        >
          {a.title}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium" style={{ color }}>
            {classCode}
          </span>
          {a.estMinutes > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {minutesLabel(a.estMinutes)}
            </span>
          )}
          <StatusChip status={a.status} />
        </div>
      </button>

      {/* Due */}
      {!done && (
        <Badge tone={due.urgent ? 'danger' : 'neutral'}>{due.text}</Badge>
      )}

      {/* Actions */}
      <div className="flex items-center opacity-0 transition group-hover:opacity-100">
        <button
          onClick={onEdit}
          aria-label="Edit"
          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => actions.removeAssignment(a.id)}
          aria-label="Delete"
          className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

function StatusChip({ status }: { status: Assignment['status'] }) {
  if (status === 'in_progress')
    return (
      <span className="flex items-center gap-1 text-accent">
        <Loader className="h-3 w-3" /> In progress
      </span>
    )
  if (status === 'graded')
    return (
      <span className="flex items-center gap-1 text-success">
        <Check className="h-3 w-3" /> Graded
      </span>
    )
  if (status === 'todo')
    return (
      <span className="flex items-center gap-1">
        <CircleDashed className="h-3 w-3" /> To do
      </span>
    )
  return null
}
