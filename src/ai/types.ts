/**
 * The AI layer.
 *
 * Astra's assistant is designed to *think*, not just answer — so a response can
 * carry structured "cards" (a study plan, live grade math, a priority list)
 * alongside its prose. The engine that produces these is pluggable
 * (`AiProvider`); Phase 4 ships a local context-aware mentor, and an
 * Anthropic-backed provider slots in behind the same interface later.
 */
import type { Db } from '#/data/store'

export type Role = 'user' | 'assistant'

export interface AiMessage {
  id: string
  role: Role
  text: string
  cards?: AiCard[]
  suggestions?: string[]
  ts: number
}

/** Rich, rendered attachments a mentor reply can include. */
export type AiCard =
  | {
      type: 'plan'
      usedMinutes: number
      blocks: { time: string; title: string; classCode: string; colorIndex: number }[]
      leftover: string[]
    }
  | {
      type: 'gradeMath'
      classCode: string
      current: number
      targetLetter: string
      finalWeight: number
      needed: number
      verdict: 'locked' | 'reachable' | 'stretch' | 'impossible'
    }
  | {
      type: 'priorities'
      items: { title: string; classCode: string; score: number; due: string }[]
    }
  | {
      type: 'grades'
      weighted: number
      unweighted: number
      rows: { code: string; letter: string; pct: number | null; colorIndex: number }[]
    }

export interface AiReply {
  text: string
  cards?: AiCard[]
  suggestions?: string[]
}

/** The full picture the assistant reasons over — the same context a real LLM
 *  call would be handed as a system preamble. */
export interface AiProvider {
  readonly name: string
  respond(input: string, db: Db): Promise<AiReply>
}
