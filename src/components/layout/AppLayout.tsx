import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { StatusBar } from './StatusBar'
import { AiDock } from './AiDock'
import { useData } from '#/data/store'
import { sendToAstra } from '#/ai/chatStore'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const location = useLocation()
  const db = useData()

  // Close the mobile sidebar on route change.
  useEffect(() => setSidebarOpen(false), [location.pathname])

  // The universal search box asks Claude: open the assistant and send the query.
  function handleSearch(query: string) {
    setAiOpen(true)
    void sendToAstra(query, db)
  }

  // ⌘K / Ctrl+K focuses search; Esc closes the AI dock.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        document
          .querySelector<HTMLInputElement>('input[type="search"]')
          ?.focus()
      }
      if (e.key === 'Escape') setAiOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

      <div className="flex min-h-dvh flex-col lg:pl-[248px]">
        <TopBar
          onMenu={() => setSidebarOpen(true)}
          onOpenAi={() => setAiOpen(true)}
          onSearch={handleSearch}
        />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <StatusBar />
      </div>

      <AiDock open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  )
}
