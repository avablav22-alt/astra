/**
 * App preferences — settings, accessibility, integration stubs, plan/feature
 * flags, and onboarding state. Its own reactive store persisted separately from
 * the domain data. Applies the reduced-motion class to <html> when set.
 */
import { useSyncExternalStore } from 'react'

export type Plan = 'free' | 'premium'
export type AiTone = 'calm' | 'encouraging' | 'direct'
export type HelpLevel = 'lots' | 'balanced' | 'minimal'

export interface Integration {
  id: string
  name: string
  desc: string
  connected: boolean
}

export interface Prefs {
  onboarded: boolean
  reducedMotion: boolean
  highContrast: boolean
  plan: Plan
  aiTone: AiTone
  helpLevel: HelpLevel
  integrations: Integration[]
}

const KEY = 'astra-prefs-v1'

const DEFAULT_INTEGRATIONS: Integration[] = [
  { id: 'gcal', name: 'Google Calendar', desc: 'Two-way sync of classes, tests, and study blocks', connected: false },
  { id: 'gdrive', name: 'Google Drive', desc: 'Attach docs and files to classes and assignments', connected: false },
  { id: 'gdocs', name: 'Google Docs', desc: 'Open and cite your essays inline', connected: false },
  { id: 'gclass', name: 'Google Classroom', desc: 'Import assignments and due dates automatically', connected: false },
  { id: 'canvas', name: 'Canvas', desc: 'Pull grades and assignments from your LMS', connected: false },
  { id: 'apple', name: 'Apple Calendar', desc: 'Sync with iCloud calendar on your devices', connected: false },
]

function defaults(): Prefs {
  return {
    onboarded: false,
    reducedMotion: false,
    highContrast: false,
    plan: 'free',
    aiTone: 'calm',
    helpLevel: 'balanced',
    integrations: DEFAULT_INTEGRATIONS,
  }
}

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Prefs>
      // Keep the canonical integrations list, preserving connection state.
      const integrations = DEFAULT_INTEGRATIONS.map((def) => ({
        ...def,
        connected:
          parsed.integrations?.find((i) => i.id === def.id)?.connected ?? false,
      }))
      return { ...defaults(), ...parsed, integrations }
    }
  } catch {
    /* ignore */
  }
  return defaults()
}

let state: Prefs = load()
const listeners = new Set<() => void>()

function applySideEffects() {
  const root = document.documentElement
  root.classList.toggle('reduce-motion', state.reducedMotion)
  root.classList.toggle('high-contrast', state.highContrast)
}
applySideEffects()

function set(patch: Partial<Prefs>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
  applySideEffects()
  listeners.forEach((l) => l())
}

export function usePrefs(): Prefs {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}

export const prefsActions = {
  set,
  completeOnboarding() {
    set({ onboarded: true })
  },
  toggleIntegration(id: string) {
    set({
      integrations: state.integrations.map((i) =>
        i.id === id ? { ...i, connected: !i.connected } : i,
      ),
    })
  },
}

/* --- Monetization: feature flags (nothing is paywalled yet) --------------- */
export interface Feature {
  id: string
  name: string
  tier: Plan
}

export const FEATURES: Feature[] = [
  { id: 'dashboard', name: 'Dashboard & planning', tier: 'free' },
  { id: 'grades', name: 'Grade calculator & GPA', tier: 'free' },
  { id: 'ai-basic', name: 'AI mentor (daily limit)', tier: 'free' },
  { id: 'ai-unlimited', name: 'Unlimited AI + Claude models', tier: 'premium' },
  { id: 'ocr', name: 'Handwriting OCR', tier: 'premium' },
  { id: 'college', name: 'College OS & essay feedback', tier: 'premium' },
  { id: 'integrations', name: 'Calendar & LMS sync', tier: 'premium' },
]

/** Whether the current plan unlocks a feature. Not enforced anywhere yet —
 *  the architecture is here for when monetization turns on. */
export function hasFeature(plan: Plan, tier: Plan): boolean {
  return tier === 'free' || plan === 'premium'
}
