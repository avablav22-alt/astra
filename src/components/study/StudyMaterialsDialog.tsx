import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, FileText, Layers, ListChecks, Sparkles } from 'lucide-react'
import { Dialog } from '#/components/ui/Dialog'
import { Button } from '#/components/ui/Button'
import { actions } from '#/data/store'
import type { Note } from '#/data/types'
import { generateStudyMaterials } from '#/study/generate'

type Tab = 'flashcards' | 'summary' | 'vocab' | 'quiz'

export function StudyMaterialsDialog({
  open,
  onClose,
  note,
}: {
  open: boolean
  onClose: () => void
  note?: Note
}) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('flashcards')
  const materials = useMemo(
    () => (note ? generateStudyMaterials(note.body) : null),
    [note],
  )

  if (!note || !materials) return null

  const saveDeck = () => {
    if (materials.flashcards.length === 0) return
    const deck = actions.addDeck({
      classId: note.classId,
      title: note.title,
      createdAt: new Date().toISOString(),
      cards: materials.flashcards.map((c, i) => ({
        id: `fc_${Date.now()}_${i}`,
        front: c.front,
        back: c.back,
        ease: 2.5,
        intervalDays: 0,
        due: new Date().toISOString(),
        reps: 0,
      })),
    })
    onClose()
    navigate(`/study?deck=${deck.id}`)
  }

  const tabs: { id: Tab; label: string; icon: typeof Layers; count: number }[] = [
    { id: 'flashcards', label: 'Flashcards', icon: Layers, count: materials.flashcards.length },
    { id: 'summary', label: 'Summary', icon: FileText, count: 0 },
    { id: 'vocab', label: 'Vocab', icon: BookOpen, count: materials.vocab.length },
    { id: 'quiz', label: 'Quiz', icon: ListChecks, count: materials.quiz.length },
  ]

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Study materials"
      description={`Generated from “${note.title}”`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={saveDeck}
            disabled={materials.flashcards.length === 0}
          >
            <Sparkles className="h-4 w-4" /> Save as flashcard deck
          </Button>
        </>
      }
    >
      <div className="mb-3 flex gap-1 rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition ${
              tab === t.id
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
            {t.count > 0 && (
              <span className="text-[10px] text-subtle">{t.count}</span>
            )}
          </button>
        ))}
      </div>

      <div className="max-h-72 overflow-y-auto">
        {tab === 'flashcards' && (
          <div className="space-y-1.5">
            {materials.flashcards.map((c, i) => (
              <div key={i} className="rounded-xl border border-border p-3 text-sm">
                <div className="font-medium">{c.front}</div>
                <div className="mt-1 text-muted-foreground">{c.back}</div>
              </div>
            ))}
            {materials.flashcards.length === 0 && <Empty />}
          </div>
        )}
        {tab === 'summary' && (
          <p className="rounded-xl border border-border p-4 text-sm leading-relaxed">
            {materials.summary}
          </p>
        )}
        {tab === 'vocab' && (
          <div className="space-y-1.5">
            {materials.vocab.map((v, i) => (
              <div key={i} className="flex gap-2 text-sm">
                <span className="w-32 shrink-0 font-semibold">{v.term}</span>
                <span className="text-muted-foreground">{v.def}</span>
              </div>
            ))}
            {materials.vocab.length === 0 && <Empty />}
          </div>
        )}
        {tab === 'quiz' && (
          <ol className="space-y-2.5">
            {materials.quiz.map((q, i) => (
              <li key={i} className="text-sm">
                <div className="font-medium">
                  {i + 1}. {q.question}
                </div>
                <details className="mt-0.5">
                  <summary className="cursor-pointer text-xs text-accent">
                    Show answer
                  </summary>
                  <div className="mt-1 text-muted-foreground">{q.answer}</div>
                </details>
              </li>
            ))}
            {materials.quiz.length === 0 && <Empty />}
          </ol>
        )}
      </div>
    </Dialog>
  )
}

function Empty() {
  return (
    <p className="py-6 text-center text-sm text-muted-foreground">
      Not enough structured content in this note. Try writing lines like
      “Term: definition”.
    </p>
  )
}
