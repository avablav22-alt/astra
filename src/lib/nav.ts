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
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, phase: 1, group: 'core' },
  { to: '/classes', label: 'Classes', icon: BookOpen, phase: 2, group: 'core' },
  { to: '/assignments', label: 'Assignments', icon: ListChecks, phase: 3, group: 'core' },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays, phase: 3, group: 'core' },
  { to: '/ai', label: 'AI', icon: Bot, phase: 4, group: 'core' },
  { to: '/notes', label: 'Notes', icon: FileText, phase: 5, group: 'core' },
  { to: '/study', label: 'Study', icon: Target, phase: 5, group: 'core' },
  { to: '/grades', label: 'Grades', icon: TrendingUp, phase: 2, group: 'core' },
  { to: '/college', label: 'College', icon: GraduationCap, phase: 8, group: 'college' },
  { to: '/portfolio', label: 'Portfolio', icon: FolderKanban, phase: 8, group: 'college' },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, phase: 7, group: 'system' },
  { to: '/settings', label: 'Settings', icon: Settings, phase: 9, group: 'system' },
]

export const brandIcon = Sparkles
