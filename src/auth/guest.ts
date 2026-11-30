/**
 * Guest ("View the demo") mode.
 *
 * Lets anyone explore a fully-populated Astra without creating an account —
 * used for the public demo link (e.g. a college/portfolio submission). It seeds
 * the in-memory store with the example student and bypasses the auth gate. It
 * never touches the cloud, so it can't affect any real account's data.
 */
import { useSyncExternalStore } from 'react'
import { seedDemoLocal } from '#/data/store'

const KEY = 'astra-guest'
let guest = false
try {
  guest = sessionStorage.getItem(KEY) === '1'
} catch {
  /* private mode */
}
const listeners = new Set<() => void>()

export function useGuest(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => guest,
    () => guest,
  )
}

/** Enter demo mode: seed example data and show the app. */
export function enterGuest() {
  guest = true
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    /* ignore */
  }
  seedDemoLocal()
  listeners.forEach((l) => l())
}

/** Leave demo mode (e.g. to sign up for a real account). */
export function exitGuest() {
  guest = false
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

/** True if this browser is currently in guest/demo mode. */
export function isGuest(): boolean {
  return guest
}
