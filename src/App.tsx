import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '#/components/layout/AppLayout'
import { Dashboard } from '#/pages/Dashboard'
import { Classes } from '#/pages/Classes'
import { ClassDetail } from '#/pages/ClassDetail'
import { Grades } from '#/pages/Grades'
import { Assignments } from '#/pages/Assignments'
import { Calendar } from '#/pages/Calendar'
import { AI } from '#/pages/AI'
import { Notes } from '#/pages/Notes'
import { Study } from '#/pages/Study'
import { Placeholder } from '#/pages/Placeholder'
import { previews } from '#/pages/previews'

// Routes that are fully built get real pages; everything else renders a
// roadmap preview from `previews`.
const BUILT = new Set([
  '/classes',
  '/assignments',
  '/calendar',
  '/ai',
  '/notes',
  '/study',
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
      { path: 'notes', element: <Notes /> },
      { path: 'study', element: <Study /> },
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

export function App() {
  return <RouterProvider router={router} />
}
