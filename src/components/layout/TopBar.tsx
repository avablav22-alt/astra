import { useState } from 'react'
import { Menu, Moon, Search, Sparkles, Sun } from 'lucide-react'
import { useTheme } from '#/lib/theme'
import { Button } from '#/components/ui/Button'

interface TopBarProps {
  onMenu: () => void
  onOpenAi: () => void
  onSearch: (query: string) => void
}

export function TopBar({ onMenu, onOpenAi, onSearch }: TopBarProps) {
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    onSearch(q)
    setQuery('')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border px-4 glass lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenu}
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Universal search → asks Claude */}
      <form
        onSubmit={submit}
        className="group relative flex h-10 max-w-md flex-1 items-center"
        role="search"
      >
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search or ask Astra anything…"
          className="h-full w-full rounded-xl border border-border bg-card pl-9 pr-16 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/25"
          aria-label="Ask Astra"
          enterKeyHint="search"
        />
        <kbd className="absolute right-2.5 hidden rounded-md border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:block">
          ⌘K
        </kbd>
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
        </Button>

        {/* Universal AI button */}
        <Button variant="accent" onClick={onOpenAi} className="gap-1.5">
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Ask Astra</span>
        </Button>
      </div>
    </header>
  )
}
