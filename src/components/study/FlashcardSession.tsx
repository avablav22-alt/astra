import { useMemo, useState } from 'react'
import { Check, PartyPopper, RotateCw, X } from 'lucide-react'
import { actions, dueCards } from '#/data/store'
import type { FlashcardDeck } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { cn } from '#/lib/utils'

/** A spaced-repetition study session over a deck's due cards. */
export function FlashcardSession({
  deck,
  onExit,
}: {
  deck: FlashcardDeck
  onExit: () => void
}) {
  // Snapshot the due queue once when the session starts.
  const queue = useMemo(() => {
    const due = dueCards(deck)
    return (due.length ? due : deck.cards).map((c) => c.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.id])

  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)

  const card = deck.cards.find((c) => c.id === queue[idx])

  const rate = (grade: 'again' | 'good' | 'easy') => {
    if (!card) return
    actions.reviewCard(deck.id, card.id, grade)
    setDone((d) => d + 1)
    setFlipped(false)
    setIdx((i) => i + 1)
  }

  if (!card || idx >= queue.length) {
    return (
      <div className="grid place-items-center py-14 text-center">
        <PartyPopper className="mb-3 h-10 w-10 text-success" />
        <h3 className="text-lg font-bold">Session complete</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          You reviewed {done} card{done === 1 ? '' : 's'}. Spaced repetition will
          resurface them right before you'd forget.
        </p>
        <Button variant="primary" className="mt-5" onClick={onExit}>
          Done
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <button onClick={onExit} className="flex items-center gap-1 hover:text-foreground">
          <X className="h-3.5 w-3.5" /> Exit
        </button>
        <span>
          {idx + 1} / {queue.length}
        </span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${(idx / queue.length) * 100}%` }}
        />
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          'grid min-h-56 w-full place-items-center rounded-3xl border border-border bg-card p-8 text-center transition',
          'card-hover',
        )}
      >
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
            {flipped ? 'Answer' : 'Question'}
          </div>
          <div className="text-lg font-medium">
            {flipped ? card.back : card.front}
          </div>
          {!flipped && (
            <div className="mt-4 flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <RotateCw className="h-3 w-3" /> Tap to flip
            </div>
          )}
        </div>
      </button>

      {flipped ? (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Button variant="soft" onClick={() => rate('again')} className="flex-col !py-3">
            <span className="font-semibold">Again</span>
            <span className="text-[10px] text-muted-foreground">&lt; 10 min</span>
          </Button>
          <Button variant="soft" onClick={() => rate('good')} className="flex-col !py-3">
            <span className="font-semibold text-foreground">Good</span>
            <span className="text-[10px] text-muted-foreground">on track</span>
          </Button>
          <Button variant="accent" onClick={() => rate('easy')} className="flex-col !py-3">
            <span className="font-semibold">Easy</span>
            <span className="text-[10px] opacity-80">longer gap</span>
          </Button>
        </div>
      ) : (
        <Button
          variant="primary"
          className="mt-4 w-full"
          onClick={() => setFlipped(true)}
        >
          <Check className="h-4 w-4" /> Show answer
        </Button>
      )}
    </div>
  )
}
