import { Link } from 'react-router-dom'
import { Maximize2, Sparkles, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useData } from '#/data/store'
import { useChat, sendToAstra } from '#/ai/chatStore'
import { ChatThread } from '#/components/ai/ChatThread'
import { Composer } from '#/components/ai/Composer'

interface AiDockProps {
  open: boolean
  onClose: () => void
}

/** Universal AI dock — the same conversation as the /ai page, everywhere. */
export function AiDock({ open, onClose }: AiDockProps) {
  const db = useData()
  const { thread, thinking } = useChat()
  const send = (t: string) => sendToAstra(t, db)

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
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Astra</div>
            <div className="text-[11px] text-muted-foreground">
              Your academic mentor
            </div>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Link
              to="/ai"
              onClick={onClose}
              aria-label="Open full assistant"
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Maximize2 className="h-4 w-4" />
            </Link>
            <button
              onClick={onClose}
              aria-label="Close assistant"
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ChatThread
            thread={thread}
            thinking={thinking}
            onSuggestion={send}
            compact
          />
        </div>

        <div className="border-t border-border p-3">
          <Composer onSend={send} disabled={thinking} placeholder="Ask Astra…" />
        </div>
      </aside>
    </>
  )
}
