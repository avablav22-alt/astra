import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '#/lib/utils'

export function Composer({
  onSend,
  disabled,
  placeholder = 'Ask Astra anything…',
  autoFocus,
}: {
  onSend: (text: string) => void
  disabled?: boolean
  placeholder?: string
  autoFocus?: boolean
}) {
  const [value, setValue] = useState('')
  const submit = () => {
    const t = value.trim()
    if (!t || disabled) return
    onSend(t)
    setValue('')
  }
  return (
    <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
      <textarea
        rows={1}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            submit()
          }
        }}
        placeholder={placeholder}
        className="max-h-32 flex-1 resize-none bg-transparent px-2.5 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
      />
      <button
        onClick={submit}
        disabled={disabled || !value.trim()}
        aria-label="Send"
        className={cn(
          'grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground transition',
          'disabled:opacity-40 enabled:hover:brightness-110 enabled:active:scale-95',
        )}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  )
}
