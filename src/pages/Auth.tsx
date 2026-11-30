import { useState } from 'react'
import { ArrowRight, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/Button'
import { Input, Field } from '#/components/ui/Input'
import { signIn, signUp } from '#/auth/authStore'
import { enterGuest } from '#/auth/guest'

type Mode = 'signin' | 'signup'

/** The account screen shown when cloud sync is on and no one is signed in. */
export function Auth() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!email.trim() || password.length < 6) {
      setError('Enter your email and a password of at least 6 characters.')
      return
    }
    setBusy(true)
    const res =
      mode === 'signin'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password)
    setBusy(false)
    if (!res.ok) {
      setError(res.error ?? 'Something went wrong. Try again.')
      return
    }
    if (res.needsConfirmation) {
      setNotice(
        'Check your inbox to confirm your email, then come back and sign in.',
      )
      setMode('signin')
    }
    // On success with a session, the auth listener swaps the app to the
    // signed-in view automatically.
  }

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4">
      <div className="aurora" aria-hidden />
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === 'signin'
              ? 'Sign in to reach your classes, grades, and tutor anywhere.'
              : 'Your classes, grades, and tutor — synced across every device.'}
          </p>
        </div>

        <form
          onSubmit={submit}
          className="card space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <Field label="Email">
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
              autoFocus
            />
          </Field>
          <Field label="Password" hint="At least 6 characters.">
            <Input
              type="password"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setError(null)
              setNotice(null)
            }}
            className="font-semibold text-primary hover:underline"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>

        <div className="mt-6 flex items-center gap-3 text-[11px] uppercase tracking-wide text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or
          <span className="h-px flex-1 bg-border" />
        </div>
        <button
          type="button"
          onClick={enterGuest}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-2.5 text-sm font-semibold transition hover:bg-muted"
        >
          View the demo — no account needed
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
