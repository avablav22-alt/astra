import { NavLink, Outlet } from 'react-router-dom'
import {
  BarChart3,
  BookMarked,
  BrainCircuit,
  NotebookPen,
  Repeat,
} from 'lucide-react'
import { cn } from '#/lib/utils'

const tabs = [
  { to: '/analytics', label: 'Overview', icon: BarChart3, end: true },
  { to: '/analytics/journal', label: 'Journal', icon: NotebookPen, end: false },
  { to: '/analytics/habits', label: 'Habits', icon: Repeat, end: false },
  { to: '/analytics/brain-dump', label: 'Brain Dump', icon: BrainCircuit, end: false },
  { to: '/analytics/resources', label: 'Resources', icon: BookMarked, end: false },
]

/** The "insights & self-tracking" hub grouped under the Analytics nav item. */
export function AnalyticsLayout() {
  return (
    <div className="flex min-h-[calc(100dvh-6.25rem)] flex-col">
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
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  )
}
