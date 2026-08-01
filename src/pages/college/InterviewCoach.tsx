import { useMemo, useState } from 'react'
import {
  ChevronRight,
  Lightbulb,
  MessagesSquare,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { Card } from '#/components/ui/Card'
import { Button } from '#/components/ui/Button'
import { Badge } from '#/components/ui/Badge'
import { cn } from '#/lib/utils'

const QUESTIONS = [
  'Tell me about yourself.',
  'Why are you interested in this college?',
  'Describe a challenge you overcame.',
  'What do you do outside of class?',
  'Tell me about a time you led a team.',
  'What are you most proud of?',
  'How would a friend describe you?',
  'Where do you see yourself in ten years?',
]

interface FeedbackLine {
  tone: 'good' | 'tip'
  text: string
}

function critique(answer: string): { score: number; lines: FeedbackLine[] } {
  const words = answer.trim() ? answer.trim().split(/\s+/).length : 0
  const lines: FeedbackLine[] = []
  let score = 40

  if (words === 0) return { score: 0, lines: [{ tone: 'tip', text: 'Give it a try — even a rough answer helps.' }] }

  if (words < 40) lines.push({ tone: 'tip', text: 'A bit short. Aim for 60–120 words — add a specific example.' })
  else if (words > 220) lines.push({ tone: 'tip', text: 'Getting long. Tighten it so the key point lands fast.' })
  else { lines.push({ tone: 'good', text: 'Good length — concise but substantial.' }); score += 20 }

  if (/\bI\b/.test(answer)) { score += 10 } else lines.push({ tone: 'tip', text: 'Speak from your own experience — use "I".' })

  if (/\d/.test(answer)) { lines.push({ tone: 'good', text: 'Nice — you included a concrete detail or number.' }); score += 15 }
  else lines.push({ tone: 'tip', text: 'Add a specific detail (a number, a name, a result) to make it memorable.' })

  if (/\b(result|learned|realized|because|so that|led to)\b/i.test(answer)) { lines.push({ tone: 'good', text: 'You connected actions to an outcome or lesson.' }); score += 15 }
  else lines.push({ tone: 'tip', text: 'End with the result or what you learned — that\'s what interviewers remember.' })

  const fillers = (answer.match(/\b(um|like|really|very|stuff|things)\b/gi) || []).length
  if (fillers >= 3) lines.push({ tone: 'tip', text: 'Trim filler words to sound more confident.' })

  return { score: Math.min(100, score), lines }
}

export function InterviewCoach() {
  const [idx, setIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const feedback = useMemo(() => critique(answer), [answer])

  const next = () => {
    setIdx((i) => (i + 1) % QUESTIONS.length)
    setAnswer('')
    setSubmitted(false)
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 lg:px-8">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
            <MessagesSquare className="h-4 w-4" /> Interview Coach
          </div>
          <h1 className="mt-0.5 text-2xl font-bold tracking-tight">Mock interview</h1>
        </div>
        <span className="text-xs text-muted-foreground">
          {idx + 1} / {QUESTIONS.length}
        </span>
      </header>

      <Card className="mb-4 p-6 aurora">
        <div className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="pt-1.5 text-lg font-semibold">{QUESTIONS[idx]}</p>
        </div>
      </Card>

      <textarea
        value={answer}
        onChange={(e) => {
          setAnswer(e.target.value)
          setSubmitted(false)
        }}
        placeholder="Type your answer as if you were speaking it out loud…"
        className="h-40 w-full resize-none rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed outline-none focus:border-ring"
      />

      <div className="mt-3 flex items-center gap-2">
        <Button
          variant="primary"
          disabled={!answer.trim()}
          onClick={() => setSubmitted(true)}
        >
          <Lightbulb className="h-4 w-4" /> Get feedback
        </Button>
        <Button variant="ghost" onClick={next}>
          Skip <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setAnswer('')
            setSubmitted(false)
          }}
          aria-label="Clear"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {submitted && (
        <Card className="mt-4 p-5">
          <div className="mb-3 flex items-center gap-2">
            <h3 className="text-sm font-semibold">Feedback</h3>
            <Badge
              tone={feedback.score >= 75 ? 'success' : feedback.score >= 50 ? 'warning' : 'danger'}
              className="ml-auto"
            >
              {feedback.score}/100
            </Badge>
          </div>
          <div className="space-y-2">
            {feedback.lines.map((l, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <span
                  className={cn(
                    'mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full',
                    l.tone === 'good' ? 'bg-success' : 'bg-accent',
                  )}
                />
                <span className={l.tone === 'good' ? '' : 'text-muted-foreground'}>
                  {l.text}
                </span>
              </div>
            ))}
          </div>
          <Button variant="soft" className="mt-4 w-full" onClick={next}>
            Next question <ChevronRight className="h-4 w-4" />
          </Button>
        </Card>
      )}
    </div>
  )
}
