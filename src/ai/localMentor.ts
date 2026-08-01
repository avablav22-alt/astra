/**
 * The local mentor engine — Astra's Phase-4 brain.
 *
 * It reasons over the full app context to produce calm, useful, *structured*
 * replies (plans, grade math, priority lists) rather than search-engine text.
 * It is intentionally deterministic and offline: no key, no network. The
 * Anthropic-backed provider (see provider.ts) implements the same AiProvider
 * interface, so swapping to a real LLM changes nothing in the UI.
 */
import type { Db } from '#/data/store'
import {
  classById,
  classLetter,
  classPercent,
  neededOnFinal,
  planStudySessions,
} from '#/data/store'
import type { AiCard, AiReply } from './types'
import { buildContext } from './context'
import { timeOfDay } from '#/lib/format'
import type { Class } from '#/data/types'

const LETTER_TARGETS: Record<string, number> = {
  'A+': 97, A: 93, 'A-': 90, 'B+': 87, B: 83, 'B-': 80, 'C+': 77, C: 73,
}

function findClass(input: string, classes: Class[]): Class | undefined {
  const s = input.toLowerCase()
  // Try code, then name words, then subject keywords.
  const byCode = classes.find((c) => s.includes(c.code.toLowerCase()))
  if (byCode) return byCode
  const byName = classes.find((c) =>
    c.name
      .toLowerCase()
      .split(/\s+/)
      .some((w) => w.length > 3 && s.includes(w)),
  )
  if (byName) return byName
  const subjects: [RegExp, string][] = [
    [/\bhistor|apush|us history\b/, 'histor'],
    [/\bcalc|math|deriv|integral\b/, 'calc'],
    [/\bbio|cell|enzyme\b/, 'bio'],
    [/\beng|essay|english|rhetor\b/, 'eng'],
    [/\bspan|spanish\b/, 'span'],
  ]
  for (const [re, key] of subjects) {
    if (re.test(s)) {
      const hit = classes.find(
        (c) => c.code.toLowerCase().includes(key) || c.name.toLowerCase().includes(key),
      )
      if (hit) return hit
    }
  }
  return undefined
}

function parseTargetLetter(input: string): string | undefined {
  const m = input.match(/\b([A-D][+-]?)\b/)
  if (m && LETTER_TARGETS[m[1].toUpperCase()]) return m[1].toUpperCase()
  return undefined
}

function planCard(db: Db, hours: number): { card?: AiCard; text: string } {
  const start = new Date()
  start.setMinutes(start.getMinutes() > 30 ? 60 : 30, 0, 0)
  const plan = planStudySessions(db, {
    start,
    availableMinutes: Math.round(hours * 60),
  })
  if (plan.blocks.length === 0)
    return {
      text: "You're all caught up — nothing open to schedule right now. Enjoy the breather, or get ahead on something due next week.",
    }
  const card: AiCard = {
    type: 'plan',
    usedMinutes: plan.usedMinutes,
    blocks: plan.blocks.map((b) => ({
      time: `${timeOfDay(b.start)}–${timeOfDay(b.end)}`,
      title: b.title.replace('Study · ', ''),
      classCode: classById(db.classes, b.classId)?.code ?? '',
      colorIndex: classById(db.classes, b.classId)?.colorIndex ?? 1,
    })),
    leftover: plan.leftover,
  }
  const first = card.blocks[0]
  return {
    card,
    text: `Here's the smartest way to spend ${
      hours % 1 === 0 ? hours : hours.toFixed(1)
    } hour${hours === 1 ? '' : 's'}. Start with **${first.title}** — it's your highest-priority task. Work in focused 50-minute blocks and take the short breaks; you'll get more done than grinding straight through.`,
  }
}

function gradeMathCard(
  db: Db,
  cls: Class,
  targetLetter: string,
  finalWeight: number,
): AiReply {
  const current = classPercent(db, cls.id) ?? 0
  const targetPct = LETTER_TARGETS[targetLetter] ?? 90
  const needed = neededOnFinal(current, finalWeight, targetPct)
  let verdict: 'locked' | 'reachable' | 'stretch' | 'impossible'
  if (needed <= 0) verdict = 'locked'
  else if (needed > 100) verdict = 'impossible'
  else if (needed > 95) verdict = 'stretch'
  else verdict = 'reachable'

  const card: AiCard = {
    type: 'gradeMath',
    classCode: cls.code,
    current,
    targetLetter,
    finalWeight,
    needed,
    verdict,
  }
  const msg =
    verdict === 'locked'
      ? `Good news — a ${targetLetter} in ${cls.code} is already locked in. Even a 0 on the final keeps it. Breathe.`
      : verdict === 'impossible'
        ? `Being straight with you: a ${targetLetter} in ${cls.code} isn't reachable from the final alone. Let's aim for the best grade that *is* possible and talk to your teacher about any extra credit.`
        : `To finish ${cls.code} with a ${targetLetter}, you'll need about **${needed.toFixed(
            0,
          )}%** on the final (worth ${finalWeight}% of the grade). ${
            verdict === 'stretch'
              ? "That's a stretch — worth a focused review plan."
              : "Very doable with a solid study block or two."
          }`
  return {
    text: msg,
    cards: [card],
    suggestions: [`Plan my ${cls.code} study time`, 'What should I do today?'],
  }
}

function prioritiesReply(db: Db, lead: string): AiReply {
  const ctx = buildContext(db)
  const top = ctx.open.slice(0, 5)
  if (top.length === 0)
    return {
      text: "Nothing's on fire — you have no open assignments. This is a great moment to get ahead or review for anything coming up.",
    }
  const card: AiCard = {
    type: 'priorities',
    items: top.map((a) => ({
      title: a.title,
      classCode: a.classCode,
      score: a.score,
      due: a.dueText,
    })),
  }
  return {
    text: lead,
    cards: [card],
    suggestions: ['I have 2 hours', 'Plan my time', 'How are my grades?'],
  }
}

function gradesReply(db: Db): AiReply {
  const ctx = buildContext(db)
  const card: AiCard = {
    type: 'grades',
    weighted: ctx.gpa.weighted,
    unweighted: ctx.gpa.unweighted,
    rows: ctx.classes.map((c) => ({
      code: c.code,
      letter: c.letter,
      pct: c.pct,
      colorIndex: c.colorIndex,
    })),
  }
  const strongest = [...ctx.classes].sort(
    (a, b) => (b.pct ?? 0) - (a.pct ?? 0),
  )[0]
  const weakest = [...ctx.classes].sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0))[0]
  return {
    text: `You're carrying a ${ctx.gpa.weighted.toFixed(
      2,
    )} weighted GPA — strong. ${strongest.code} is your anchor at ${
      strongest.letter
    }, and ${weakest.code} has the most room to grow. Small, consistent wins there move your GPA the most.`,
    cards: [card],
    suggestions: [`What do I need on my ${weakest.code} final?`, 'What should I do today?'],
  }
}

export function localMentorReply(input: string, db: Db): AiReply {
  const s = input.toLowerCase().trim()

  // 1) Time / planning: "I have 3 hours", "plan my time", "study plan"
  const hoursMatch = s.match(/(\d+(?:\.\d+)?)\s*(hours?|hrs?|h)\b/)
  if (hoursMatch || /\bplan\b|study plan|schedule my/.test(s)) {
    let hours = hoursMatch ? parseFloat(hoursMatch[1]) : 2
    if (/half an hour|30 min/.test(s)) hours = 0.5
    hours = Math.max(0.5, Math.min(12, hours))
    const { card, text } = planCard(db, hours)
    return {
      text: `${text}${
        card ? '\n\nOpen the Calendar and tap "Plan my time" to drop these blocks onto your day.' : ''
      }`,
      cards: card ? [card] : undefined,
      suggestions: ['What should I do today?', 'How are my grades?'],
    }
  }

  // 2) Overwhelmed / stressed
  if (/overwhelm|stress|anxious|too much|behind|panic|drowning|can't keep up/.test(s)) {
    const r = prioritiesReply(
      db,
      "Take a breath — you're more on top of this than it feels. Let's make it small. Here's everything that matters, in order. You don't have to do it all at once; just start at the top, and I'll handle the rest of the plan.",
    )
    return {
      ...r,
      suggestions: ['I have 2 hours — plan it', 'Just tell me the one thing', 'How are my grades?'],
    }
  }

  // 3) Grade math — "what do I need on the final", "keep an A", "I got an 82"
  if (/final|keep (an?|my)|maintain|need.*(to get|on)|what.*need|got (an?|a)?\s*\d/.test(s)) {
    const cls =
      findClass(s, db.classes) ??
      // fall back to the class with the nearest test, else lowest grade
      [...db.classes].sort(
        (a, b) => (classPercent(db, a.id) ?? 100) - (classPercent(db, b.id) ?? 100),
      )[0]
    if (cls) {
      const target = parseTargetLetter(s) ?? classLetter(db, cls.id)
      const finalCat = db.gradeCategories.find(
        (c) => c.classId === cls.id && /final|exam/i.test(c.name),
      )
      const weight = finalCat?.weight ?? 20
      return gradeMathCard(db, cls, target === '—' ? 'A-' : target, weight)
    }
  }

  // 4) Grades / GPA / standing
  if (/grade|gpa|standing|how am i doing|how'?s my|average/.test(s)) {
    return gradesReply(db)
  }

  // 5) Priorities / today / focus
  if (/what should i|today|priorit|focus|what.*do|what.*matter|get started|first/.test(s)) {
    return prioritiesReply(
      db,
      "Here's what matters most right now, ranked by due date, grade weight, and effort. Knock these out top-first and you're in great shape.",
    )
  }

  // 6) Study materials (Phase 5 features) — graceful handoff
  if (/flashcard|quiz|study guide|practice test|cheat sheet|notes|memoriz/.test(s)) {
    return {
      text: "Turning notes into flashcards, quizzes, and study guides is coming in Study Mode (Phase 5). In the meantime, I can protect study time for it — want me to plan a focused block?",
      suggestions: ['I have 1 hour', 'What should I do today?'],
    }
  }

  // 7) Fallback — orient + offer the useful things
  const ctx = buildContext(db)
  return {
    text: `I've got your full picture — ${ctx.classes.length} classes, a ${ctx.gpa.weighted.toFixed(
      2,
    )} GPA, and ${ctx.open.length} open task${
      ctx.open.length === 1 ? '' : 's'
    }. Ask me to plan your time, break down what to do today, or run the numbers on a grade.`,
    suggestions: [
      'What should I do today?',
      'I have 3 hours',
      'How are my grades?',
      'What do I need on my finals?',
    ],
  }
}
