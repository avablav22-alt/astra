import { Bot, RotateCcw } from 'lucide-react'
import { useData } from '#/data/store'
import { useChat, sendToAstra, resetChat } from '#/ai/chatStore'
import { getProvider } from '#/ai/provider'
import { ChatThread } from '#/components/ai/ChatThread'
import { Composer } from '#/components/ai/Composer'
import { Button } from '#/components/ui/Button'
import { Badge } from '#/components/ui/Badge'

const STARTERS = [
  'What should I do today?',
  'I have 3 hours — plan it',
  "I'm feeling overwhelmed",
  'What do I need on my Calc final to keep a B+?',
  'How are my grades trending?',
]

export function AI() {
  const db = useData()
  const { thread, thinking } = useChat()
  const send = (t: string) => sendToAstra(t, db)
  const providerName = getProvider().name

  return (
    <div className="mx-auto flex h-[calc(100dvh-6.25rem)] max-w-3xl flex-col px-4 lg:px-8">
      <header className="flex items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20">
            <Bot className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <h1 className="text-base font-bold">Astra</h1>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              Your academic mentor
              <Badge tone="lavender">{providerName}</Badge>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetChat}
          disabled={thinking}
          aria-label="New conversation"
        >
          <RotateCcw className="h-3.5 w-3.5" /> New chat
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto py-2">
        <ChatThread thread={thread} thinking={thinking} onSuggestion={send} />
      </div>

      {thread.length <= 1 && (
        <div className="flex flex-wrap gap-1.5 pb-2">
          {STARTERS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-accent"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="pb-4 pt-1">
        <Composer onSend={send} disabled={thinking} autoFocus />
        <p className="mt-1.5 text-center text-[11px] text-subtle">
          Astra sees your live grades, deadlines, and schedule. It guides you —
          it won't do the work for you.
        </p>
      </div>
    </div>
  )
}
