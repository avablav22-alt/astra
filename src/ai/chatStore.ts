/**
 * Chat state for the assistant — its own tiny reactive store so the AI page and
 * the global AI dock share one conversation. The thread persists; the transient
 * "thinking" flag does not.
 */
import { useSyncExternalStore } from 'react'
import type { Db } from '#/data/store'
import { uid } from '#/data/store'
import type { AiMessage } from './types'
import { getProvider } from './provider'

const KEY = 'astra-ai-v1'

interface ChatState {
  thread: AiMessage[]
  thinking: boolean
}

function welcome(): AiMessage {
  return {
    id: 'ai_welcome',
    role: 'assistant',
    text: "Hi — I'm Astra. I can see all your classes, grades, and deadlines, so I don't just answer, I think it through with you. Tell me how much time you have, ask what to do today, or run the numbers on a grade.",
    suggestions: [
      'What should I do today?',
      'I have 3 hours',
      'How are my grades?',
    ],
    ts: 0,
  }
}

function load(): ChatState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { thread: JSON.parse(raw) as AiMessage[], thinking: false }
  } catch {
    /* ignore */
  }
  return { thread: [welcome()], thinking: false }
}

let state: ChatState = load()
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.thread))
  } catch {
    /* ignore */
  }
}
function setState(next: Partial<ChatState>) {
  state = { ...state, ...next }
  persist()
  emit()
}

export function useChat(): ChatState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}

/** Send a user message and append the assistant's reply. `db` supplies the live
 *  app context the mentor reasons over. */
export async function sendToAstra(text: string, db: Db) {
  const trimmed = text.trim()
  if (!trimmed || state.thinking) return

  const userMsg: AiMessage = {
    id: uid('m'),
    role: 'user',
    text: trimmed,
    ts: Date.now(),
  }
  setState({ thread: [...state.thread, userMsg], thinking: true })

  try {
    const reply = await getProvider().respond(trimmed, db)
    const asstMsg: AiMessage = {
      id: uid('m'),
      role: 'assistant',
      text: reply.text,
      cards: reply.cards,
      suggestions: reply.suggestions,
      ts: Date.now(),
    }
    setState({ thread: [...state.thread, asstMsg], thinking: false })
  } catch (err) {
    const asstMsg: AiMessage = {
      id: uid('m'),
      role: 'assistant',
      text:
        'I hit a snag reaching my reasoning engine. The local mentor is always available — try again in a moment.',
      ts: Date.now(),
    }
    setState({ thread: [...state.thread, asstMsg], thinking: false })
    if (import.meta.env.DEV) console.error(err)
  }
}

export function resetChat() {
  setState({ thread: [welcome()], thinking: false })
}
