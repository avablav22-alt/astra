import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppLayout } from '#/components/layout/AppLayout'
import { Dashboard } from '#/pages/Dashboard'
import { Placeholder } from '#/pages/Placeholder'
import { previews } from '#/pages/previews'

const placeholderRoutes = Object.entries(previews).map(([path, feature]) => ({
  path,
  element: <Placeholder feature={feature} />,
}))

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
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
