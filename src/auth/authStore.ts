/**
 * Authentication state (Supabase Auth).
 *
 * A small reactive store mirroring the codebase's data-store style. It exposes
 * the current session and sign-in / sign-up / sign-out actions. When Supabase
 * isn't configured, it reports "ready, no session" and the app runs local-only.
 *
 * On sign-in / sign-out it notifies the data layer (`onSignIn` / `onSignOut`)
 * so the user's cloud document is pulled down or the view is cleared.
 */
import { useSyncExternalStore } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '#/data/supabase'
import { onSignIn, onSignOut } from '#/data/store'

export interface AuthState {
  session: Session | null
  loading: boolean
}

let state: AuthState = { session: null, loading: Boolean(supabase) }
const listeners = new Set<() => void>()

function set(patch: Partial<AuthState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

if (supabase) {
  // Fires immediately with the restored session (INITIAL_SESSION), then on
  // every future auth change. We dedupe sign-in by user id.
  supabase.auth.onAuthStateChange((_event, session) => {
    const prevId = state.session?.user.id ?? null
    const nextId = session?.user.id ?? null
    set({ session, loading: false })
    if (nextId && nextId !== prevId) void onSignIn(nextId)
    else if (!nextId && prevId) onSignOut()
  })
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}

export interface AuthResult {
  ok: boolean
  error?: string
  needsConfirmation?: boolean
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!supabase) return { ok: false, error: 'Cloud accounts are not configured.' }
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  return error ? { ok: false, error: error.message } : { ok: true }
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  if (!supabase) return { ok: false, error: 'Cloud accounts are not configured.' }
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) return { ok: false, error: error.message }
  // If email confirmation is required, there's no session yet.
  return { ok: true, needsConfirmation: !data.session }
}

export async function signOut(): Promise<void> {
  if (!supabase) return
  await supabase.auth.signOut()
}
