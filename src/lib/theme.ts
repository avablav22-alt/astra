import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'astra-theme'

function current(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** Theme toggle hook. The initial class is applied by an inline script in
 *  index.html to avoid a flash of the wrong theme. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current)

  const apply = useCallback((t: Theme) => {
    const root = document.documentElement
    root.classList.toggle('dark', t === 'dark')
    try {
      localStorage.setItem(KEY, t)
    } catch {
      /* private mode — ignore */
    }
    setTheme(t)
  }, [])

  const toggle = useCallback(
    () => apply(current() === 'dark' ? 'light' : 'dark'),
    [apply],
  )

  useEffect(() => setTheme(current()), [])

  return { theme, toggle, setTheme: apply }
}
