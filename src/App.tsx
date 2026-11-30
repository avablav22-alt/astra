import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '#/components/layout/AppLayout'
import { Dashboard } from '#/pages/Dashboard'
import { Classes } from '#/pages/Classes'
import { ClassDetail } from '#/pages/ClassDetail'
import { Grades } from '#/pages/Grades'
import { Assignments } from '#/pages/Assignments'
import { Calendar } from '#/pages/Calendar'
import { AI } from '#/pages/AI'
import { Study } from '#/pages/Study'
import { WorkspaceLayout } from '#/pages/workspace/WorkspaceLayout'
import { NotesHome } from '#/pages/workspace/NotesHome'
import { ReadingMode } from '#/pages/workspace/ReadingMode'
import { EssayStudio } from '#/pages/workspace/EssayStudio'
import { ResearchAssistant } from '#/pages/workspace/ResearchAssistant'
import { KnowledgeGraph } from '#/pages/workspace/KnowledgeGraph'
import { Ocr } from '#/pages/workspace/Ocr'
import { AnalyticsLayout } from '#/pages/analytics/AnalyticsLayout'
import { Overview } from '#/pages/analytics/Overview'
import { Journal } from '#/pages/analytics/Journal'
import { Habits } from '#/pages/analytics/Habits'
import { BrainDump } from '#/pages/analytics/BrainDump'
import { Resources } from '#/pages/analytics/Resources'
import { CollegeLayout } from '#/pages/college/CollegeLayout'
import { Applications } from '#/pages/college/Applications'
import { CollegeMatch } from '#/pages/college/CollegeMatch'
import { Scholarships } from '#/pages/college/Scholarships'
import { Activities } from '#/pages/college/Activities'
import { StoryVault } from '#/pages/college/StoryVault'
import { GrowthTimeline } from '#/pages/college/GrowthTimeline'
import { InterviewCoach } from '#/pages/college/InterviewCoach'
import { Resume } from '#/pages/college/Resume'
import { Portfolio } from '#/pages/Portfolio'
import { Settings } from '#/pages/Settings'
import { Onboarding } from '#/pages/Onboarding'
import { Auth } from '#/pages/Auth'
import { usePrefs } from '#/lib/prefs'
import { Placeholder } from '#/pages/Placeholder'
import { previews } from '#/pages/previews'
import { Sparkles } from 'lucide-react'
import { cloudEnabled } from '#/data/supabase'
import { useSyncStatus } from '#/data/store'
import { useAuth } from '#/auth/authStore'
import { useGuest } from '#/auth/guest'

// Routes that are fully built get real pages; everything else renders a
// roadmap preview from `previews`.
const BUILT = new Set([
  '/classes',
  '/assignments',
  '/calendar',
  '/ai',
  '/notes',
  '/study',
  '/analytics',
  '/college',
  '/portfolio',
  '/settings',
])
const placeholderRoutes = Object.entries(previews)
  .filter(([path]) => !BUILT.has(path))
  .map(([path, feature]) => ({
    path,
    element: <Placeholder feature={feature} />,
  }))

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'classes', element: <Classes /> },
      { path: 'classes/:id', element: <ClassDetail /> },
      { path: 'grades', element: <Grades /> },
      { path: 'assignments', element: <Assignments /> },
      { path: 'calendar', element: <Calendar /> },
      { path: 'ai', element: <AI /> },
      {
        path: 'notes',
        element: <WorkspaceLayout />,
        children: [
          { index: true, element: <NotesHome /> },
          { path: 'reading', element: <ReadingMode /> },
          { path: 'essays', element: <EssayStudio /> },
          { path: 'research', element: <ResearchAssistant /> },
          { path: 'graph', element: <KnowledgeGraph /> },
          { path: 'ocr', element: <Ocr /> },
        ],
      },
      { path: 'study', element: <Study /> },
      {
        path: 'analytics',
        element: <AnalyticsLayout />,
        children: [
          { index: true, element: <Overview /> },
          { path: 'journal', element: <Journal /> },
          { path: 'habits', element: <Habits /> },
          { path: 'brain-dump', element: <BrainDump /> },
          { path: 'resources', element: <Resources /> },
        ],
      },
      {
        path: 'college',
        element: <CollegeLayout />,
        children: [
          { index: true, element: <Applications /> },
          { path: 'match', element: <CollegeMatch /> },
          { path: 'scholarships', element: <Scholarships /> },
          { path: 'activities', element: <Activities /> },
          { path: 'stories', element: <StoryVault /> },
          { path: 'growth', element: <GrowthTimeline /> },
          { path: 'interview', element: <InterviewCoach /> },
          { path: 'resume', element: <Resume /> },
        ],
      },
      { path: 'portfolio', element: <Portfolio /> },
      { path: 'settings', element: <Settings /> },
      ...placeholderRoutes,
      {
        path: '*',
        element: (
          <Placeholder
            feature={{
              icon: previews['/settings'].icon,
              title: 'Page not found',
              tagline: "That page doesn't exist yet — head back to your dashboard.",
              phase: 1,
              bullets: ['Use the sidebar to navigate Astra.'],
            }}
          />
        ),
      },
    ],
  },
])

/** A calm full-screen splash shown while the session / cloud data load. */
function Splash() {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden">
      <div className="aurora" aria-hidden />
      <div className="flex flex-col items-center gap-3">
        <div className="grid h-12 w-12 animate-pulse place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg">
          <Sparkles className="h-6 w-6" />
        </div>
        <span className="text-sm text-muted-foreground">Loading Astra…</span>
      </div>
    </div>
  )
}

/** Local-only mode (no Supabase configured): onboarding gates the app. */
function LocalApp() {
  const { onboarded } = usePrefs()
  if (!onboarded) return <Onboarding />
  return <RouterProvider router={router} />
}

/** Cloud mode: require an account, then load the user's synced data. */
function CloudApp() {
  const { session, loading } = useAuth()
  const guest = useGuest()
  const sync = useSyncStatus()
  if (loading) return <Splash />
  if (!session && !guest) return <Auth />
  if (session && sync !== 'ready') return <Splash />
  return <RouterProvider router={router} />
}

export function App() {
  return cloudEnabled ? <CloudApp /> : <LocalApp />
}
