import type { Db } from '#/data/store'
import type { AiProvider, AiReply } from './types'
import { localMentorReply } from './localMentor'
import { contextSummary } from './context'

/** The default provider: a local, offline, context-aware mentor. */
export const localProvider: AiProvider = {
  name: 'Astra · local mentor',
  async respond(input: string, db: Db): Promise<AiReply> {
    // A short, believable "thinking" beat.
    await new Promise((r) => setTimeout(r, 420 + Math.min(input.length * 8, 500)))
    return localMentorReply(input, db)
  },
}

/**
 * The Anthropic-backed provider. It needs a server (an edge/serverless function
 * that holds the API key — never ship a key to the browser). Wiring is a
 * one-file change: POST { system: contextSummary(db), message } to that route
 * and map the reply onto AiReply. Left as a documented stub until a backend
 * exists, so the local mentor stays the default.
 */
export const anthropicProvider: AiProvider = {
  name: 'Astra · Claude',
  async respond(input: string, db: Db): Promise<AiReply> {
    const endpoint = import.meta.env.VITE_ASTRA_AI_ENDPOINT as string | undefined
    if (!endpoint) {
      // No backend wired up — quietly use the built-in mentor.
      return localMentorReply(input, db)
    }
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ system: contextSummary(db), message: input }),
      })
      if (!res.ok) throw new Error(`AI endpoint error ${res.status}`)
      const reply = (await res.json()) as Partial<AiReply>
      if (!reply || typeof reply.text !== 'string' || !reply.text.trim()) {
        throw new Error('AI endpoint returned no text')
      }
      // Blend Claude's prose with the local engine's structured cards (grade
      // math, study plans, priority lists) so the reply is both smart and rich.
      const local = localMentorReply(input, db)
      return {
        text: reply.text,
        cards: reply.cards ?? local.cards,
        suggestions: reply.suggestions ?? local.suggestions,
      }
    } catch {
      // Any server/network hiccup → fall back to the offline mentor so the
      // assistant always answers instead of erroring.
      return localMentorReply(input, db)
    }
  },
}

/** Resolve the active provider. Falls back to the local mentor whenever a real
 *  backend isn't configured, so the assistant always works. */
export function getProvider(): AiProvider {
  return import.meta.env.VITE_ASTRA_AI_ENDPOINT ? anthropicProvider : localProvider
}
