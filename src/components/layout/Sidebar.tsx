import { NavLink } from 'react-router-dom'
import { brandIcon as BrandIcon, navItems } from '#/lib/nav'
import { useData } from '#/data/store'
import { cn } from '#/lib/utils'
import { Flame } from 'lucide-react'

interface SidebarProps {
  open: boolean
  onNavigate: () => void
}

const groupLabels: Record<string, string> = {
  core: 'Academic',
  college: 'College & Growth',
  system: 'Platform',
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const { student } = useData()

  return (
    <>
      {/* Scrim on mobile */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-foreground/30 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onNavigate}
        aria-hidden
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-border bg-surface/80 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/25">
            <BrandIcon className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight">Astra</div>
            <div className="text-[11px] text-muted-foreground">Academic OS</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
          {(['core', 'college', 'system'] as const).map((group) => (
            <div key={group}>
              <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-subtle">
                {groupLabels[group]}
              </div>
              <div className="space-y-0.5">
                {navItems
                  .filter((n) => n.group === group)
                  .map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onNavigate}
                      className="nav-item"
                    >
                      <item.icon
                        className="h-[18px] w-[18px] shrink-0"
                        strokeWidth={2}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.phase > 1 && (
                        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[9px] font-semibold text-subtle">
                          P{item.phase}
                        </span>
                      )}
                    </NavLink>
                  ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Student card */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary-soft-foreground">
              {student.avatarInitials}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-semibold">
                {student.name}
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                {student.gradeLabel} · Lv {student.level}
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-warning-soft px-2 py-1 text-[11px] font-semibold text-warning-soft-foreground">
              <Flame className="h-3 w-3" />
              {student.streakDays}
            </span>
          </div>
        </div>
      </aside>
    </>
  )
}
