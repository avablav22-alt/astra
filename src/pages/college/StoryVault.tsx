import { useEffect, useRef, useState } from 'react'
import { FileText, Lock, Plus, Trash2 } from 'lucide-react'
import { actions, useData } from '#/data/store'
import type { Story } from '#/data/types'
import { Button } from '#/components/ui/Button'
import { cn } from '#/lib/utils'

export function StoryVault() {
  const { stories } = useData()
  const [selectedId, setSelectedId] = useState<string | null>(stories[0]?.id ?? null)
  const story = stories.find((s) => s.id === selectedId) ?? null

  const add = () => {
    const s = actions.addStory({ title: 'Untitled story', text: '', tags: [] })
    setSelectedId(s.id)
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-9.5rem)] max-w-5xl gap-4 px-4 py-4 lg:px-8">
      <aside className="flex w-60 shrink-0 flex-col">
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-sm font-semibold">
            <Lock className="h-4 w-4" /> Story Vault
          </span>
          <Button variant="soft" size="sm" onClick={add}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mb-2 text-[11px] text-subtle">
          Private life moments to draw on for essays.
        </p>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {stories.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedId(s.id)}
              className={cn(
                'w-full rounded-xl border p-3 text-left transition',
                selectedId === s.id
                  ? 'border-primary bg-primary-soft/40'
                  : 'border-transparent hover:bg-muted/60',
              )}
            >
              <div className="truncate text-sm font-medium">{s.title}</div>
              {s.prompt && (
                <div className="truncate text-xs text-muted-foreground">
                  {s.prompt}
                </div>
              )}
            </button>
          ))}
        </div>
      </aside>

      {story ? (
        <Editor
          key={story.id}
          story={story}
          onDelete={() => {
            actions.removeStory(story.id)
            setSelectedId(stories.find((s) => s.id !== story.id)?.id ?? null)
          }}
        />
      ) : (
        <div className="grid flex-1 place-items-center text-center text-muted-foreground">
          <div>
            <FileText className="mx-auto mb-2 h-8 w-8 opacity-40" />
            <Button variant="soft" onClick={add}>
              <Plus className="h-4 w-4" /> New story
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Editor({ story, onDelete }: { story: Story; onDelete: () => void }) {
  const [title, setTitle] = useState(story.title)
  const [prompt, setPrompt] = useState(story.prompt ?? '')
  const [text, setText] = useState(story.text)
  const [tags, setTags] = useState(story.tags.join(', '))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      actions.updateStory(story.id, {
        title,
        prompt: prompt || undefined,
        text,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      })
    }, 500)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, prompt, text, tags])

  return (
    <div className="card flex min-w-0 flex-1 flex-col p-5">
      <div className="flex items-center gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 bg-transparent text-xl font-bold outline-none"
          placeholder="Story title"
        />
        <button
          onClick={onDelete}
          aria-label="Delete story"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger-soft-foreground"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <input
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Which prompt could this answer? (optional)"
        className="mt-1 bg-transparent text-sm text-muted-foreground outline-none"
      />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tell the story — the details you'd never want to forget…"
        className="mt-3 flex-1 resize-none rounded-xl border border-border bg-card p-4 text-sm leading-relaxed outline-none focus:border-ring"
      />
      <input
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="tags, comma separated"
        className="mt-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs outline-none focus:border-ring"
      />
    </div>
  )
}
