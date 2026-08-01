import { useEffect, useMemo, useRef, useState } from 'react'
import { FileText, Pin, Plus, Sparkles, Trash2 } from 'lucide-react'
import { actions, classById, useData } from '#/data/store'
import type { Note } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'
import { Badge } from '#/components/ui/Badge'
import { StudyMaterialsDialog } from '#/components/study/StudyMaterialsDialog'
import { cn, colorVar } from '#/lib/utils'

export function Notes() {
  const { notes, classes } = useData()
  const [selectedId, setSelectedId] = useState<string | null>(
    notes[0]?.id ?? null,
  )
  const [genOpen, setGenOpen] = useState(false)

  const selected = notes.find((n) => n.id === selectedId) ?? null

  const grouped = useMemo(() => {
    const sorted = [...notes].sort(
      (a, b) =>
        Number(!!b.pinned) - Number(!!a.pinned) ||
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    return sorted
  }, [notes])

  const newNote = () => {
    const n = actions.addNote({
      title: 'Untitled note',
      body: '',
      classId: undefined,
      updatedAt: new Date().toISOString(),
    })
    setSelectedId(n.id)
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-6.25rem)] max-w-6xl gap-4 px-4 py-4 lg:px-8">
      {/* List */}
      <aside className="flex w-64 shrink-0 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <FileText className="h-4 w-4" /> Notes
          </div>
          <Button variant="soft" size="sm" onClick={newNote}>
            <Plus className="h-3.5 w-3.5" /> New
          </Button>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {grouped.map((n) => {
            const c = classById(classes, n.classId)
            return (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className={cn(
                  'w-full rounded-xl border p-3 text-left transition',
                  selectedId === n.id
                    ? 'border-primary bg-primary-soft/40'
                    : 'border-transparent hover:bg-muted/60',
                )}
              >
                <div className="flex items-center gap-1.5">
                  {n.pinned && <Pin className="h-3 w-3 text-primary" />}
                  <span className="flex-1 truncate text-sm font-medium">
                    {n.title || 'Untitled'}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {n.body.split('\n')[0] || 'Empty'}
                </div>
                {c && (
                  <span
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium"
                    style={{ color: colorVar(c.colorIndex) }}
                  >
                    ● {c.code}
                  </span>
                )}
              </button>
            )
          })}
          {grouped.length === 0 && (
            <p className="p-4 text-center text-sm text-muted-foreground">
              No notes yet.
            </p>
          )}
        </div>
      </aside>

      {/* Editor */}
      <div className="min-w-0 flex-1">
        {selected ? (
          <Editor
            key={selected.id}
            note={selected}
            classes={classes}
            onGenerate={() => setGenOpen(true)}
            onDelete={() => {
              actions.removeNote(selected.id)
              setSelectedId(notes.find((n) => n.id !== selected.id)?.id ?? null)
            }}
          />
        ) : (
          <div className="grid h-full place-items-center text-center text-muted-foreground">
            <div>
              <FileText className="mx-auto mb-2 h-8 w-8 opacity-40" />
              <p className="text-sm">Select a note or create one.</p>
            </div>
          </div>
        )}
      </div>

      <StudyMaterialsDialog
        open={genOpen}
        onClose={() => setGenOpen(false)}
        note={selected ?? undefined}
      />
    </div>
  )
}

function Editor({
  note,
  classes,
  onGenerate,
  onDelete,
}: {
  note: Note
  classes: ReturnType<typeof useData>['classes']
  onGenerate: () => void
  onDelete: () => void
}) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [classId, setClassId] = useState(note.classId ?? '')
  const [saved, setSaved] = useState(true)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced autosave.
  useEffect(() => {
    setSaved(false)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      actions.updateNote(note.id, {
        title,
        body,
        classId: classId || undefined,
      })
      setSaved(true)
    }, 500)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, classId])

  return (
    <div className="card flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border p-3">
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
        <Badge tone={saved ? 'success' : 'neutral'} className="ml-1">
          {saved ? 'Saved' : 'Saving…'}
        </Badge>
        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="soft"
            size="sm"
            onClick={() => actions.updateNote(note.id, { pinned: !note.pinned })}
          >
            <Pin className="h-3.5 w-3.5" />
            {note.pinned ? 'Pinned' : 'Pin'}
          </Button>
          <Button variant="accent" size="sm" onClick={onGenerate}>
            <Sparkles className="h-3.5 w-3.5" /> Study materials
          </Button>
          <button
            onClick={onDelete}
            aria-label="Delete note"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Note title"
        className="border-b border-border bg-transparent px-5 py-3 text-lg font-semibold outline-none placeholder:text-muted-foreground"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Start writing… Tip: lines like “Term: definition” become flashcards."
        className="flex-1 resize-none bg-transparent p-5 text-sm leading-relaxed outline-none placeholder:text-muted-foreground"
      />
    </div>
  )
}
