import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { StatusBar } from './StatusBar'
import { AiDock } from './AiDock'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const location = useLocation()

  // Close the mobile sidebar on route change.
  useEffect(() => setSidebarOpen(false), [location.pathname])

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
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

      <div className="flex min-h-dvh flex-col lg:pl-[248px]">
        <TopBar
          onMenu={() => setSidebarOpen(true)}
          onOpenAi={() => setAiOpen(true)}
        />
        <main className="flex-1">
          <Outlet />
        </main>
        <StatusBar />
      </div>

      <AiDock open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  )
}
