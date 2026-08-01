import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  FileText,
  FolderKanban,
  GraduationCap,
  Settings,
  Target,
  TrendingUp,
} from 'lucide-react'
import type { FeaturePreview } from './Placeholder'

/** Preview copy for every not-yet-built route, keyed by path. */
export const previews: Record<string, FeaturePreview> = {
  '/classes': {
    icon: BookOpen,
    title: 'Classes',
    tagline:
      'One hub per class — teacher, schedule, grading weights, live grade, assignments, notes and resources in a single calm page.',
    phase: 2,
    bullets: [
      'A page per class with meeting days, room, and teacher',
      'Custom weighted grade categories that stay in sync',
      'Every assignment, note and resource for the class in one place',
      'Upload a syllabus and Astra sets the whole class up for you',
    ],
  },
  '/assignments': {
    icon: TrendingUp,
    title: 'Assignment Hub',
    tagline:
      'Every assignment across every class, ranked by what actually matters — with Astra breaking big projects into steps.',
    phase: 3,
    bullets: [
      'Unified cross-class list with a smart priority score',
      'Quick-add and drag-through statuses (todo → done)',
      'Astra breaks big assignments into a sequence of steps',
      'Filter by class, status, due date and grade impact',
    ],
  },
  '/calendar': {
    icon: CalendarDays,
    title: 'Calendar',
    tagline:
      'Day, week and month views with classes, tests and study blocks — and an AI planner that fills your free time intelligently.',
    phase: 3,
    bullets: [
      'Assignments, tests and study blocks on one timeline',
      'Astra schedules study sessions into your open time',
      'Turn "I have 3 hours" into an optimal plan',
      'Sync-ready for Google and Apple Calendar',
    ],
  },
  '/ai': {
    icon: Bot,
    title: 'AI Tutor & Planner',
    tagline:
      'A calm, intelligent mentor that always has your full context — it thinks with you rather than just answering.',
    phase: 4,
    bullets: [
      'Guides you toward answers instead of handing them over',
      'Live grade math: "you need a 94 on the final to keep an A"',
      'Turns available time into a prioritized study plan',
      'Sees your classes, grades, deadlines and study history',
    ],
  },
  '/notes': {
    icon: FileText,
    title: 'Notes',
    tagline:
      'A beautiful editor organized by class, with "generate study materials" on every note.',
    phase: 5,
    bullets: [
      'Clean, distraction-free writing organized by class',
      'One click turns any note into flashcards or a study guide',
      'Photograph handwritten notes → searchable text (OCR)',
      'Links into the knowledge graph across subjects',
    ],
  },
  '/study': {
    icon: Target,
    title: 'Study Mode',
    tagline:
      'Flashcards, practice quizzes, a Forest-style focus timer and spaced repetition — with a library of proven study methods.',
    phase: 5,
    bullets: [
      'Spaced-repetition flashcards that schedule themselves',
      'AI-generated practice quizzes from your own notes',
      'Pomodoro / focus timer that protects your attention',
      'A study-methods library, each with a built-in tool',
    ],
  },
  '/college': {
    icon: GraduationCap,
    title: 'College Command Center',
    tagline:
      'Applications, deadlines, essays, scholarships and personal growth — the whole college journey, organized.',
    phase: 8,
    bullets: [
      'Track applications, requirements and deadlines per school',
      'Story Vault and Growth Timeline to fuel your essays',
      'Activities, awards and hours that build your resume',
      'AI mock interviews and college-match suggestions',
    ],
  },
  '/portfolio': {
    icon: FolderKanban,
    title: 'Portfolio Builder',
    tagline:
      'Showcase projects, writing, art and photography — and let your resume build itself from what you add.',
    phase: 8,
    bullets: [
      'Curated showcase of projects and creative work',
      'Auto-generated resume pulling from activities + portfolio',
      'Shareable, beautifully laid-out pages',
      'Grows with you from high school into your career',
    ],
  },
  '/analytics': {
    icon: BarChart3,
    title: 'Analytics',
    tagline:
      'Study time, grade trends and productivity patterns — in animated charts that make your effort visible.',
    phase: 7,
    bullets: [
      'See where your study time actually goes',
      'Grade trends and GPA trajectory over time',
      'Productivity patterns and best focus windows',
      'Gentle, motivating — never a source of stress',
    ],
  },
  '/settings': {
    icon: Settings,
    title: 'Settings',
    tagline:
      'Integrations, AI tone, accessibility and your account — everything configurable, nothing overwhelming.',
    phase: 9,
    bullets: [
      'Connect Google, Canvas, Classroom and Apple Calendar',
      'Tune Astra’s tone and how much help you want',
      'Accessibility: reduced motion, contrast, keyboard nav',
      'Free and premium tiers via feature flags',
    ],
  },
}
