import { NavLink, Outlet } from 'react-router-dom'
import {
  Award,
  FileText,
  GraduationCap,
  Landmark,
  MessagesSquare,
  Milestone,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { cn } from '#/lib/utils'

const tabs = [
  { to: '/college', label: 'Applications', icon: Landmark, end: true },
  { to: '/college/match', label: 'Match', icon: Sparkles, end: false },
  { to: '/college/scholarships', label: 'Scholarships', icon: Award, end: false },
  { to: '/college/activities', label: 'Activities', icon: Trophy, end: false },
  { to: '/college/stories', label: 'Story Vault', icon: FileText, end: false },
  { to: '/college/growth', label: 'Growth', icon: Milestone, end: false },
  { to: '/college/interview', label: 'Interview', icon: MessagesSquare, end: false },
  { to: '/college/resume', label: 'Resume', icon: GraduationCap, end: false },
]

export function CollegeLayout() {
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
