import { useEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'
import type { AiMessage } from '#/ai/types'
import { MessageCards } from '#/ai/MessageCards'
import { cn } from '#/lib/utils'

/** Render a simple **bold** span; the mentor uses it lightly for emphasis. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? (
          <strong key={i} className="font-semibold">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

export function ChatThread({
  thread,
  thinking,
  onSuggestion,
  compact,
}: {
  thread: AiMessage[]
  thinking: boolean
  onSuggestion: (text: string) => void
  compact?: boolean
}) {
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [thread.length, thinking])

  return (
    <div className={cn('space-y-4', compact ? 'text-sm' : '')}>
      {thread.map((m) => (
        <div key={m.id}>
          {m.role === 'user' ? (
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                {m.text}
              </div>
            </div>
          ) : (
            <div className="flex gap-2.5">
              <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="whitespace-pre-wrap rounded-2xl rounded-tl-md bg-surface px-3.5 py-2 text-sm leading-relaxed">
                  <RichText text={m.text} />
                </div>
                {m.cards && m.cards.length > 0 && <MessageCards cards={m.cards} />}
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => onSuggestion(s)}
                        className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-accent"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ))}

      {thinking && (
        <div className="flex gap-2.5">
          <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-surface px-4 py-3">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      )}
      <div ref={endRef} />
    </div>
  )
}
