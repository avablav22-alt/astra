import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * Astra's secure AI endpoint.
 *
 * This runs on the server (Vercel), so it — and ONLY it — ever sees the
 * Anthropic API key. The browser POSTs { system, message }; we forward that to
 * Claude and return { text }. The key lives in the ANTHROPIC_API_KEY
 * environment variable, set in the Vercel dashboard — never in the code, never
 * in the browser, never in git.
 *
 * If the key isn't configured we answer 500, and the app quietly falls back to
 * its built-in offline mentor, so nothing ever hard-breaks.
 */

// Allow the model to spend real time reasoning without tripping the timeout.
export const config = { maxDuration: 60 }

const MENTOR_PERSONA = `You are Astra, an AI academic mentor for a student.
You are calm, warm, precise, and genuinely encouraging — never preachy or
robotic. You help with grades, planning, studying, essays, college and life.
Ground every answer in the student's actual context below. Be concrete and
specific: reference real classes, assignments, and numbers when they're
relevant. Keep replies focused and skimmable — short paragraphs, the
occasional tight list. When you give a plan, make it realistic. If you don't
have enough information, say so plainly and ask one good question.`

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    // No key configured → let the client fall back to the local mentor.
    res.status(500).json({ error: 'AI is not configured on the server.' })
    return
  }

  const { system, message } =
    (req.body as { system?: string; message?: string }) ?? {}

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'Missing "message".' })
    return
  }

  const client = new Anthropic({ apiKey })
  const model = process.env.ANTHROPIC_MODEL || 'claude-opus-5'

  const systemPrompt =
    MENTOR_PERSONA +
    (system ? `\n\n--- The student's current context ---\n${system}` : '')

  try {
    // Stream so long / thinking-heavy responses never hit a request timeout.
    const stream = client.messages.stream({
      model,
      max_tokens: 2048,
      thinking: { type: 'adaptive' },
      system: systemPrompt,
      messages: [{ role: 'user', content: message }],
    })

    const final = await stream.finalMessage()

    const text = final.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim()

    res.status(200).json({ text: text || "I'm here — could you say a bit more?" })
  } catch (err) {
    console.error('Astra AI error:', err)
    res.status(502).json({ error: 'The AI service had a problem.' })
  }
}
