import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Phase in which the full feature lands; used for the roadmap badge. */
  phase: number
  group: 'core' | 'college' | 'system'
  /** True once the feature is actually shipped (hides the roadmap badge). */
  built?: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, phase: 1, group: 'core', built: true },
  { to: '/classes', label: 'Classes', icon: BookOpen, phase: 2, group: 'core', built: true },
  { to: '/assignments', label: 'Assignments', icon: ListChecks, phase: 3, group: 'core', built: true },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, phase: 3, group: 'core', built: true },
  { to: '/ai', label: 'AI', icon: Bot, phase: 4, group: 'core', built: true },
  { to: '/notes', label: 'Notes', icon: FileText, phase: 5, group: 'core', built: true },
  { to: '/study', label: 'Study', icon: Target, phase: 5, group: 'core', built: true },
  { to: '/grades', label: 'Grades', icon: TrendingUp, phase: 2, group: 'core', built: true },
  { to: '/college', label: 'College', icon: GraduationCap, phase: 8, group: 'college', built: true },
  { to: '/portfolio', label: 'Portfolio', icon: FolderKanban, phase: 8, group: 'college', built: true },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, phase: 7, group: 'system', built: true },
  { to: '/settings', label: 'Settings', icon: Settings, phase: 9, group: 'system', built: true },
]

export const brandIcon = Sparkles
