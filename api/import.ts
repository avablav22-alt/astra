import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * Astra's assignment importer.
 *
 * Takes a blob of pasted text (from Schoology, a planner, an email — anything)
 * plus the student's class list, and returns clean, structured assignments with
 * each one auto-sorted to the right class and its due date normalized to a real
 * date. A forced tool call guarantees structured output. Same server-side key
 * rule as the other endpoints; the client falls back to a light local parser.
 */
export const config = { maxDuration: 30 }

const SYSTEM = `You turn messy pasted school text into structured assignments.
For each distinct assignment/task/test you find:
- Write a short, clean title (strip course prefixes and clutter).
- Match it to exactly one of the student's classes by id, using the class
  names/codes given. If nothing matches confidently, set classId to null.
- Resolve the due date to an ISO 8601 date using the provided "today"; if a
  weekday or "tomorrow"/"next week" is given, compute the real date. If no due
  date is stated, use null.
- Estimate effort in minutes (typical homework 30–60; big projects more).
- Mark isTest true for tests, quizzes, and exams (these get 0 est minutes).
Ignore lines that aren't assignments (announcements, greetings, headers).`

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    res.status(500).json({ error: 'AI is not configured on the server.' })
    return
  }

  const { text, classes, today } =
    (req.body as {
      text?: string
      classes?: { id: string; code: string; name: string }[]
      today?: string
    }) ?? {}

  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: 'Missing "text".' })
    return
  }

  const client = new Anthropic({ apiKey })
  const model = process.env.ANTHROPIC_MODEL || 'claude-opus-5'
  const classList = (classes ?? [])
    .map((c) => `- id="${c.id}" · ${c.code} · ${c.name}`)
    .join('\n')

  try {
    const msg = await client.messages.create({
      model,
      max_tokens: 2000,
      system: SYSTEM,
      tool_choice: { type: 'tool', name: 'import_assignments' },
      tools: [
        {
          name: 'import_assignments',
          description: 'Return the structured assignments parsed from the text.',
          input_schema: {
            type: 'object',
            properties: {
              assignments: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    classId: {
                      type: ['string', 'null'],
                      description: "One of the provided class ids, or null.",
                    },
                    dueDate: {
                      type: ['string', 'null'],
                      description: 'ISO 8601 date, or null.',
                    },
                    estMinutes: { type: 'number' },
                    isTest: { type: 'boolean' },
                  },
                  required: ['title', 'classId', 'dueDate', 'estMinutes', 'isTest'],
                },
              },
            },
            required: ['assignments'],
          },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `Today is ${today || new Date().toISOString()}.

The student's classes:
${classList || '(no classes yet)'}

Pasted text to import:
"""
${text.slice(0, 8000)}
"""

Extract the assignments.`,
        },
      ],
    })

    const tool = msg.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use',
    )
    if (!tool) throw new Error('No structured output returned')
    res.status(200).json(tool.input)
  } catch (err) {
    console.error('Astra import error:', err)
    res.status(502).json({ error: 'The AI service had a problem.' })
  }
}
