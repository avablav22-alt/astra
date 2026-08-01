import { Sparkles, X, ArrowUp, Clock3, Wand2 } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useData } from '#/data/store'
import { Badge } from '#/components/ui/Badge'

interface AiDockProps {
  open: boolean
  onClose: () => void
}

const suggestions = [
  { icon: Clock3, text: 'I have 3 hours — what should I do?' },
  { icon: Wand2, text: 'Turn my Bio notes into flashcards' },
  { icon: Sparkles, text: "What do I need on the final to keep an A?" },
]

/** Universal AI dock. Phase 1 ships the calm-mentor shell; Phase 4 wires it to
 *  the Anthropic API with full app context (grades, deadlines, study history). */
export function AiDock({ open, onClose }: AiDockProps) {
  const { student, insight } = useData()

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-foreground/25 backdrop-blur-sm transition-opacity',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-label="Astra AI assistant"
        aria-modal="true"
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col border-l border-border bg-card shadow-2xl transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Astra</div>
            <div className="text-[11px] text-muted-foreground">
              Your academic mentor
            </div>
          </div>
          <Badge tone="lavender" className="ml-2">
            Phase 4
          </Badge>
          <button
            onClick={onClose}
            aria-label="Close assistant"
            className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="rounded-2xl bg-primary-soft/60 p-4">
            <p className="text-sm leading-relaxed">
              Hi {student.name.split(' ')[0]} 👋 I always see your full picture —
              classes, grades, deadlines and study history. Once I'm switched on
              in Phase 4, ask me anything and I'll think it through with you.
            </p>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
              Today's focus
            </div>
            <div className="card p-4">
              <div className="mb-1 text-sm font-semibold">
                {insight.headline}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {insight.body}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-subtle">
              Try asking
            </div>
            <div className="space-y-2">
              {suggestions.map((s) => (
                <button
                  key={s.text}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left text-sm transition hover:border-border-strong hover:bg-muted"
                >
                  <s.icon className="h-4 w-4 shrink-0 text-accent" />
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Composer (inert until Phase 4) */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-3 py-2">
            <input
              disabled
              placeholder="Ask Astra… (available in Phase 4)"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            />
            <button
              disabled
              className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-foreground opacity-50"
              aria-label="Send"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
