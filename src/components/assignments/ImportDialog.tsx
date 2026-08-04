import { useState } from 'react'
import { DownloadCloud, Loader2, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import { parseAssignments, type ParsedAssignment } from '#/import/parse'
import { syncSchoology } from '#/import/schoology'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'
import { dueLabel } from '#/lib/format'

interface Row extends ParsedAssignment {
  include: boolean
}

/** Paste any list of assignments → Astra sorts each to the right class. */
export function ImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { classes } = useData()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Row[] | null>(null)

  function reset() {
    setText('')
    setRows(null)
    setBusy(false)
    setSyncing(false)
    setError(null)
  }

  function toRows(parsed: ParsedAssignment[]): Row[] {
    // Default an unmatched class to the first class so the row is always valid.
    return parsed.map((p) => ({
      ...p,
      classId: p.classId ?? classes[0]?.id ?? null,
      include: true,
    }))
  }

  async function sort() {
    if (!text.trim()) return
    setError(null)
    setBusy(true)
    const parsed = await parseAssignments(text, classes)
    setRows(toRows(parsed))
    setBusy(false)
  }

  async function pullSchoology() {
    setError(null)
    setSyncing(true)
    const result = await syncSchoology(classes)
    setSyncing(false)
    if (result.error) {
      setError(result.error)
      return
    }
    if (result.assignments.length === 0) {
      setError('Schoology connected, but no upcoming assignments were found.')
      return
    }
    setRows(toRows(result.assignments))
  }

  function addAll() {
    const chosen = (rows ?? []).filter((r) => r.include && r.classId)
    for (const r of chosen) {
      const due = r.dueDate
        ? new Date(r.dueDate)
        : (() => {
            const d = new Date()
            d.setDate(d.getDate() + 1)
            d.setHours(23, 59, 0, 0)
            return d
          })()
      actions.addAssignment({
        classId: r.classId!,
        title: r.title,
        dueDate: due.toISOString(),
        status: 'todo',
        estMinutes: r.estMinutes,
        weightHint: r.isTest ? 'high' : 'medium',
      })
    }
    reset()
    onClose()
  }

  const includeCount = (rows ?? []).filter((r) => r.include && r.classId).length

  return (
    <Dialog
      open={open}
      onClose={busy ? () => {} : onClose}
      title="Import assignments"
      footer={
        rows ? (
          <>
            <Button variant="ghost" onClick={() => setRows(null)}>
              Back
            </Button>
            <Button variant="primary" onClick={addAll} disabled={includeCount === 0}>
              Add {includeCount} assignment{includeCount === 1 ? '' : 's'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button variant="primary" onClick={sort} disabled={!text.trim() || busy}>
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sorting…
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" /> Sort with Astra
                </>
              )}
            </Button>
          </>
        )
      }
    >
      {!rows ? (
        <div className="space-y-3">
          <button
            onClick={pullSchoology}
            disabled={syncing}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 disabled:opacity-60"
          >
            {syncing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Pulling from Schoology…
              </>
            ) : (
              <>
                <DownloadCloud className="h-4 w-4" /> Pull from Schoology
              </>
            )}
          </button>

          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or paste
            <span className="h-px flex-1 bg-border" />
          </div>

          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
            Paste anything — your to-do list, a planner, an email. Astra reads
            it, pulls out each assignment, figures out the class and due date,
            and lets you review before adding.
          </p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={9}
            placeholder={
              'e.g.\nAP Bio — Lab report due Friday\nCalc problem set 4.3, due tomorrow\nAPUSH DBQ Thursday\nSpanish vocab quiz Monday'
            }
            className="w-full resize-y rounded-xl border border-border bg-card p-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/25"
          />
          {error && (
            <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
              {error}
            </p>
          )}
        </div>
      ) : rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Astra didn't find any assignments in that text. Go back and try pasting
          a bit more.
        </p>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Review and fix anything, then add. Uncheck to skip.
          </p>
          <div className="max-h-[50vh] space-y-1.5 overflow-y-auto pr-1">
            {rows.map((r, i) => {
              const due = r.dueDate ? dueLabel(r.dueDate) : null
              return (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-xl border border-border p-2"
                >
                  <input
                    type="checkbox"
                    checked={r.include}
                    onChange={(e) =>
                      setRows((rs) =>
                        rs!.map((x, j) =>
                          j === i ? { ...x, include: e.target.checked } : x,
                        ),
                      )
                    }
                    className="h-4 w-4 shrink-0 accent-[var(--primary)]"
                    aria-label="Include"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {r.title}
                      {r.isTest && (
                        <span className="ml-1.5 rounded bg-danger/10 px-1 py-0.5 text-[10px] font-semibold text-danger">
                          TEST
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {due ? due.text : 'No due date → tomorrow'}
                    </div>
                  </div>
                  <Select
                    value={r.classId ?? ''}
                    onChange={(e) =>
                      setRows((rs) =>
                        rs!.map((x, j) =>
                          j === i ? { ...x, classId: e.target.value } : x,
                        ),
                      )
                    }
                    className="h-8 w-auto shrink-0 text-xs"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}
                      </option>
                    ))}
                  </Select>
                  <button
                    onClick={() =>
                      setRows((rs) => rs!.filter((_, j) => j !== i))
                    }
                    aria-label="Remove"
                    className="shrink-0 text-muted-foreground hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </Dialog>
  )
}
