import { useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Layers, Plus, Sparkles, Target, Timer } from 'lucide-react'
import { classById, dueCards, useData } from '#/data/store'
import type { FlashcardDeck } from '#/data/types'
import { Card } from '#/components/ui/Card'
import { Badge } from '#/components/ui/Badge'
import { Button } from '#/components/ui/Button'
import { FocusTimer } from '#/components/study/FocusTimer'
import { FlashcardSession } from '#/components/study/FlashcardSession'
import { studyMethods } from '#/study/methods'
import { colorVar } from '#/lib/utils'

export function Study() {
  const { decks, classes } = useData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const timerRef = useRef<HTMLDivElement>(null)

  const activeDeckId = params.get('deck')
  const activeDeck = decks.find((d) => d.id === activeDeckId) ?? null

  const startDeck = (id: string) => setParams({ deck: id })
  const exitSession = () => setParams({})

  if (activeDeck) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <FlashcardSession deck={activeDeck} onExit={exitSession} />
      </div>
    )
  }

  const totalDue = decks.reduce((s, d) => s + dueCards(d).length, 0)

  const launchMethod = (tool: string) => {
    if (tool === 'timer')
      timerRef.current?.scrollIntoView({ behavior: 'smooth' })
    else if (tool === 'notes') navigate('/notes')
    else if (decks[0]) startDeck(decks[0].id)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Target className="h-4 w-4" /> Study
        </div>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight lg:text-3xl">
          {totalDue > 0
            ? `${totalDue} card${totalDue === 1 ? '' : 's'} due for review`
            : "You're caught up on reviews"}
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Decks / review */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Flashcard decks</h2>
            <span className="ml-auto text-xs text-muted-foreground">
              Generate more from any note
            </span>
          </div>

          {decks.length === 0 ? (
            <Card className="p-8 text-center">
              <Layers className="mx-auto mb-2 h-8 w-8 text-muted-foreground opacity-40" />
              <p className="text-sm text-muted-foreground">
                No decks yet. Open a note and tap “Study materials” to generate
                one.
              </p>
              <Button
                variant="soft"
                className="mt-4"
                onClick={() => navigate('/notes')}
              >
                <Plus className="h-4 w-4" /> Go to Notes
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {decks.map((d) => (
                <DeckCard
                  key={d.id}
                  deck={d}
                  classCode={classById(classes, d.classId)?.code}
                  colorIndex={classById(classes, d.classId)?.colorIndex ?? 1}
                  onStudy={() => startDeck(d.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Focus timer */}
        <div ref={timerRef}>
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <Timer className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold">Focus timer</h2>
            </div>
            <FocusTimer />
          </Card>
        </div>
      </div>

      {/* Study methods */}
      <div className="mt-8">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Study methods</h2>
          <span className="text-xs text-muted-foreground">
            Proven techniques, each with a built-in tool
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {studyMethods.map((m) => (
            <Card key={m.id} hover className="flex flex-col p-5">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                <m.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold">{m.name}</h3>
              <p className="mt-0.5 text-xs font-medium text-accent">
                {m.tagline}
              </p>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                {m.how}
              </p>
              <Button
                variant="soft"
                size="sm"
                className="mt-3 self-start"
                onClick={() => launchMethod(m.tool)}
              >
                {m.tool === 'timer'
                  ? 'Start a session'
                  : m.tool === 'notes'
                    ? 'Open Notes'
                    : 'Practice now'}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

function DeckCard({
  deck,
  classCode,
  colorIndex,
  onStudy,
}: {
  deck: FlashcardDeck
  classCode?: string
  colorIndex: number
  onStudy: () => void
}) {
  const due = dueCards(deck).length
  return (
    <Card hover className="overflow-hidden">
      <div className="h-1 w-full" style={{ background: colorVar(colorIndex) }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold">{deck.title}</h3>
          {classCode && <Badge>{classCode}</Badge>}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {deck.cards.length} cards ·{' '}
          {due > 0 ? (
            <span className="font-medium text-accent">{due} due</span>
          ) : (
            'all reviewed'
          )}
        </p>
        <Button
          variant={due > 0 ? 'accent' : 'soft'}
          size="sm"
          className="mt-3 w-full"
          onClick={onStudy}
        >
          {due > 0 ? `Review ${due}` : 'Study again'}
        </Button>
      </div>
    </Card>
  )
}
