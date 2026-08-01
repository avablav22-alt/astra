import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  FileText,
  Network,
  PenLine,
  ScanText,
  Search,
} from 'lucide-react'
import { cn } from '#/lib/utils'

const tabs = [
  { to: '/notes', label: 'Notes', icon: FileText, end: true },
  { to: '/notes/reading', label: 'Reading', icon: BookOpen, end: false },
  { to: '/notes/essays', label: 'Essays', icon: PenLine, end: false },
  { to: '/notes/research', label: 'Research', icon: Search, end: false },
  { to: '/notes/graph', label: 'Graph', icon: Network, end: false },
  { to: '/notes/ocr', label: 'Scan', icon: ScanText, end: false },
]

/** The knowledge Workspace — Notes plus the Phase-6 tools, under one tab bar so
 *  the 12-item sidebar stays uncluttered. */
export function WorkspaceLayout() {
  return (
    <div className="flex h-[calc(100dvh-6.25rem)] flex-col">
      <div className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 lg:px-8">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition',
                isActive
                  ? 'bg-primary-soft text-primary-soft-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )
            }
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </NavLink>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  )
}
