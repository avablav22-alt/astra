import Anthropic from '@anthropic-ai/sdk'
import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * Astra's college-application planner.
 *
 * Given a school (and the student's academic context), Claude returns a
 * personalized, actionable Common App checklist plus a short piece of advice.
 * A forced tool call guarantees clean, structured output. Same key-on-the-
 * server rule as api/ai.ts; the client falls back to a solid default checklist
 * if this isn't configured or errors.
 */
export const config = { maxDuration: 30 }

const SYSTEM = `You are an expert, up-to-date US college admissions counselor.
For the given school, produce a concrete Common Application checklist tailored
to that school's known requirements — personal statement, school-specific
supplemental essays (say how many if known), teacher and counselor
recommendations, transcript / school report, testing policy (note if
test-optional), activities list, application fee or fee waiver, and any
mid-year / interview steps. Each checklist item must be a short, actionable
task the student can tick off. Keep the advice warm, specific, and honest
about how this school fits the student's profile.`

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

  const { college, tier, context } =
    (req.body as { college?: string; tier?: string; context?: string }) ?? {}
  if (!college || typeof college !== 'string') {
    res.status(400).json({ error: 'Missing "college".' })
    return
  }

  const client = new Anthropic({ apiKey })
  const model = process.env.ANTHROPIC_MODEL || 'claude-opus-5'

  try {
    const msg = await client.messages.create({
      model,
      max_tokens: 1200,
      system: SYSTEM,
      tool_choice: { type: 'tool', name: 'application_plan' },
      tools: [
        {
          name: 'application_plan',
          description:
            'Return a personalized college application checklist and advice.',
          input_schema: {
            type: 'object',
            properties: {
              requirements: {
                type: 'array',
                items: { type: 'string' },
                description:
                  'Specific, actionable application tasks for this school (8–14 items).',
              },
              advice: {
                type: 'string',
                description:
                  "2–3 sentences of tailored advice for this student and school.",
              },
            },
            required: ['requirements', 'advice'],
          },
        },
      ],
      messages: [
        {
          role: 'user',
          content: `School: ${college}${tier ? ` (a ${tier} school for this student)` : ''}.

Student context:
${context || '(no academic context provided)'}

Produce the application checklist and advice.`,
        },
      ],
    })

    const tool = msg.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === 'tool_use',
    )
    if (!tool) throw new Error('No structured output returned')
    res.status(200).json(tool.input)
  } catch (err) {
    console.error('Astra college error:', err)
    res.status(502).json({ error: 'The AI service had a problem.' })
  }
}
