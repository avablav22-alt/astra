import { useState } from 'react'
import { ArrowRight, BrainCircuit, FileText, ListChecks, Plus, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import { Card } from '#/components/ui/Card'
import { Button } from '#/components/ui/Button'
import { Select } from '#/components/ui/Input'

/** Instant capture inbox — jot anything, sort it into a task or note later. */
export function BrainDump() {
  const { brainDump, classes } = useData()
  const [text, setText] = useState('')
  const [classFor, setClassFor] = useState<Record<string, string>>({})

  const add = () => {
    if (!text.trim()) return
    actions.addBrainDump(text.trim())
    setText('')
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 lg:px-8">
      <header className="mb-4">
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <BrainCircuit className="h-4 w-4" /> Brain Dump
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
          Get it out of your head
        </h1>
      </header>

      <Card className="mb-5 p-2">
        <div className="flex items-center gap-2">
          <Plus className="ml-1.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Type anything — a task, an idea, a reminder…"
            className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button variant="primary" size="sm" onClick={add} disabled={!text.trim()}>
            Capture
          </Button>
        </div>
      </Card>

      <div className="space-y-2">
        {brainDump.map((b) => (
          <Card key={b.id} className="p-3">
            <p className="mb-2 text-sm">{b.text}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={classFor[b.id] ?? classes[0]?.id ?? ''}
                onChange={(e) =>
                  setClassFor((m) => ({ ...m, [b.id]: e.target.value }))
                }
                className="h-8 w-auto text-xs"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </Select>
              <Button
                variant="soft"
                size="sm"
                onClick={() =>
                  actions.brainDumpToAssignment(
                    b.id,
                    classFor[b.id] ?? classes[0]?.id ?? '',
                  )
                }
              >
                <ListChecks className="h-3.5 w-3.5" /> Task
                <ArrowRight className="h-3 w-3" />
              </Button>
              <Button
                variant="soft"
                size="sm"
                onClick={() => actions.brainDumpToNote(b.id)}
              >
                <FileText className="h-3.5 w-3.5" /> Note
                <ArrowRight className="h-3 w-3" />
              </Button>
              <button
                onClick={() => actions.removeBrainDump(b.id)}
                aria-label="Delete"
                className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        ))}
        {brainDump.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Inbox zero. Capture the next thing on your mind.
          </p>
        )}
      </div>
    </div>
  )
}
