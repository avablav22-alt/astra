import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, FileText, Sparkles, Wand2 } from 'lucide-react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { Input, Field } from '#/components/ui/Input'
import { Badge } from '#/components/ui/Badge'
import { actions } from '#/data/store'
import { parseSyllabus, type ParsedSyllabus } from '#/study/syllabus'
import type { EventKind } from '#/data/types'

const SAMPLE = `Course: AP Chemistry
Instructor: Dr. Alvarez
Meets: Mon/Wed/Fri

Grading:
Tests 45%
Labs 25%
Homework 15%
Final Exam 15%

Key dates:
Sep 18 — Unit 1 Test
Oct 24 Midterm Exam
Dec 12 Final Exam`

export function SyllabusDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState<ParsedSyllabus | null>(null)

  const reset = () => {
    setText('')
    setParsed(null)
  }
  const close = () => {
    reset()
    onClose()
  }

  const doParse = () => setParsed(parseSyllabus(text))

  const create = () => {
    if (!parsed) return
    const cls = actions.addClass({
      name: parsed.className,
      code: parsed.code,
      teacher: parsed.teacher || 'TBD',
      colorIndex: ((Math.floor(Math.random() * 6) % 6) + 1),
      credits: 1,
      isAP: parsed.isAP,
      trend: 0,
      meetingDays: parsed.meetingDays,
    })
    for (const c of parsed.categories)
      actions.addCategory({ classId: cls.id, name: c.name, weight: c.weight })
    if (parsed.events.length) {
      actions.addEvents(
        parsed.events.map((e) => {
          const kind: EventKind = /test|exam|quiz|midterm/i.test(e.title)
            ? 'test'
            : 'personal'
          const end = new Date(e.date)
          end.setHours(end.getHours() + 1)
          return {
            title: e.title,
            kind,
            classId: cls.id,
            start: e.date,
            end: end.toISOString(),
          }
        }),
      )
    }
    close()
    navigate(`/classes/${cls.id}`)
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Import a syllabus"
      description={
        parsed
          ? 'Review what Astra extracted, then create the class.'
          : 'Paste your syllabus text — Astra pulls out the class, weights, and dates.'
      }
      footer={
        parsed ? (
          <>
            <Button variant="ghost" onClick={() => setParsed(null)}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button variant="primary" onClick={create}>
              <Sparkles className="h-4 w-4" /> Create class
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button variant="primary" onClick={doParse} disabled={text.trim().length < 20}>
              Parse <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        )
      }
    >
      {!parsed ? (
        <div className="space-y-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste syllabus text here…"
            className="h-56 w-full resize-none rounded-xl border border-border bg-card p-3 text-sm outline-none focus:border-ring"
          />
          <button
            onClick={() => setText(SAMPLE)}
            className="flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
          >
            <Wand2 className="h-3.5 w-3.5" /> Use a sample syllabus
          </button>
        </div>
      ) : (
        <ReviewStep parsed={parsed} onChange={setParsed} />
      )}
    </Dialog>
  )
}

function ReviewStep({
  parsed,
  onChange,
}: {
  parsed: ParsedSyllabus
  onChange: (p: ParsedSyllabus) => void
}) {
  const set = (patch: Partial<ParsedSyllabus>) => onChange({ ...parsed, ...patch })
  const weightTotal = parsed.categories.reduce((s, c) => s + c.weight, 0)

  return (
    <div className="space-y-4">
      {parsed.warnings.map((w) => (
        <div
          key={w}
          className="rounded-lg bg-warning-soft/50 px-3 py-2 text-xs text-warning-soft-foreground"
        >
          {w}
        </div>
      ))}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Class name" className="col-span-2">
          <Input value={parsed.className} onChange={(e) => set({ className: e.target.value })} />
        </Field>
        <Field label="Code">
          <Input value={parsed.code} onChange={(e) => set({ code: e.target.value })} />
        </Field>
        <Field label="Teacher">
          <Input value={parsed.teacher} onChange={(e) => set({ teacher: e.target.value })} />
        </Field>
      </div>

      <div>
        <div className="mb-1.5 flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Grade categories
          </span>
          <Badge tone={weightTotal === 100 ? 'success' : 'warning'}>
            {weightTotal}%
          </Badge>
        </div>
        <div className="space-y-1.5">
          {parsed.categories.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={c.name}
                onChange={(e) => {
                  const next = [...parsed.categories]
                  next[i] = { ...c, name: e.target.value }
                  set({ categories: next })
                }}
                className="h-9 flex-1"
              />
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={c.weight}
                  onChange={(e) => {
                    const next = [...parsed.categories]
                    next[i] = { ...c, weight: Number(e.target.value) }
                    set({ categories: next })
                  }}
                  className="h-9 w-16 text-right"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            </div>
          ))}
          {parsed.categories.length === 0 && (
            <p className="text-xs text-muted-foreground">
              None detected — you can add them on the class page.
            </p>
          )}
        </div>
      </div>

      {parsed.events.length > 0 && (
        <div>
          <div className="mb-1.5 text-xs font-medium text-muted-foreground">
            Dates found ({parsed.events.length})
          </div>
          <div className="space-y-1">
            {parsed.events.slice(0, 5).map((e, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs text-muted-foreground"
              >
                <FileText className="h-3 w-3" />
                <span className="tabular-nums">
                  {new Date(e.date).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span className="text-foreground">{e.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
