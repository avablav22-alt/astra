/**
 * Essay Studio feedback + citation formatting — offline heuristics that give
 * real structural/clarity guidance without ghostwriting. Same "upgrade to a
 * real model later" seam as the rest of the study tools.
 */
import type { Essay, Source } from '#/data/types'

export interface Feedback {
  tone: 'good' | 'warn' | 'tip'
  title: string
  detail: string
}

const TRANSITIONS = [
  'however', 'therefore', 'furthermore', 'moreover', 'consequently',
  'in contrast', 'for example', 'in addition', 'nevertheless', 'thus',
  'as a result', 'on the other hand', 'similarly', 'ultimately',
]

export function analyzeEssay(essay: Essay): {
  stats: { words: number; sentences: number; paragraphs: number; avgSentence: number }
  feedback: Feedback[]
} {
  const body = essay.body.trim()
  const words = body ? body.split(/\s+/).length : 0
  const sentenceArr = body.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 1)
  const sentences = sentenceArr.length
  const paragraphs = body ? body.split(/\n\s*\n/).filter((p) => p.trim()).length : 0
  const avgSentence = sentences ? Math.round(words / sentences) : 0

  const feedback: Feedback[] = []
  const lower = body.toLowerCase()

  // Thesis
  if (!essay.thesis.trim())
    feedback.push({
      tone: 'warn',
      title: 'No thesis yet',
      detail: 'A clear, arguable thesis is the spine of the essay. Add one before drafting further.',
    })
  else if (essay.thesis.split(/\s+/).length < 8)
    feedback.push({
      tone: 'tip',
      title: 'Sharpen the thesis',
      detail: 'Your thesis is short. Make it specific and arguable — name the claim and why it matters.',
    })
  else
    feedback.push({
      tone: 'good',
      title: 'Thesis present',
      detail: 'You have a clear thesis to anchor the argument. Make sure each paragraph ties back to it.',
    })

  // Length / structure
  if (words < 120)
    feedback.push({
      tone: 'tip',
      title: 'Keep drafting',
      detail: `You're at ${words} words. Flesh out each outline section into a full paragraph with evidence.`,
    })
  if (paragraphs > 0 && paragraphs < essay.outline.length - 1 && essay.outline.length > 2)
    feedback.push({
      tone: 'warn',
      title: 'Outline outpaces the draft',
      detail: `Your outline has ${essay.outline.length} sections but the draft has ${paragraphs} paragraph(s). Some points aren't written yet.`,
    })

  // Sentence length / clarity
  if (avgSentence > 25)
    feedback.push({
      tone: 'warn',
      title: 'Long sentences',
      detail: `Average sentence is ${avgSentence} words. Break a few up — shorter sentences read clearer.`,
    })
  else if (avgSentence > 0 && avgSentence < 10 && sentences > 4)
    feedback.push({
      tone: 'tip',
      title: 'Vary sentence length',
      detail: 'Sentences are quite short. Combine a couple to improve flow and sound less choppy.',
    })

  // Transitions
  const hasTransitions = TRANSITIONS.some((t) => lower.includes(t))
  if (words > 120 && !hasTransitions)
    feedback.push({
      tone: 'tip',
      title: 'Add signposting',
      detail: 'No transition words found. Words like "however" and "for example" guide the reader between ideas.',
    })

  // Passive voice (rough)
  const passive = (body.match(/\b(?:is|are|was|were|been|be)\s+\w+ed\b/gi) || []).length
  if (passive >= 3)
    feedback.push({
      tone: 'tip',
      title: 'Watch passive voice',
      detail: `About ${passive} passive constructions. Active voice ("Fitzgerald argues") is usually stronger.`,
    })

  // Hedging
  const hedges = (lower.match(/\b(?:very|really|a lot|kind of|sort of|maybe|things|stuff)\b/g) || []).length
  if (hedges >= 3)
    feedback.push({
      tone: 'tip',
      title: 'Trim filler',
      detail: 'Some vague/filler words crept in ("very", "things"). Replace them with precise language.',
    })

  return {
    stats: { words, sentences, paragraphs, avgSentence },
    feedback,
  }
}

/* ---------------------------------------------------------------------------
   Citations
--------------------------------------------------------------------------- */
export type CiteStyle = 'MLA' | 'APA'

export function formatCitation(s: Source, style: CiteStyle): string {
  const author = s.author?.trim() || ''
  const title = s.title.trim()
  const year = s.year?.trim() || 'n.d.'
  const pub = s.publisher?.trim() || ''

  if (style === 'APA') {
    switch (s.kind) {
      case 'website':
        return `${author}${author ? ' ' : ''}(${year}). ${title}.${s.url ? ` ${s.url}` : ''}`
      case 'video':
        return `${author}${author ? ' ' : ''}(${year}). ${title} [Video].${s.url ? ` ${s.url}` : ''}`
      case 'journal':
      case 'article':
        return `${author}${author ? ' ' : ''}(${year}). ${title}.${pub ? ` ${pub}.` : ''}`
      default: // book
        return `${author}${author ? ' ' : ''}(${year}). ${title}.${pub ? ` ${pub}.` : ''}`
    }
  }

  // MLA
  switch (s.kind) {
    case 'website':
      return `${author}${author ? '. ' : ''}"${title}."${pub ? ` ${pub},` : ''}${
        s.url ? ` ${s.url}.` : ''
      }${s.accessed ? ` Accessed ${s.accessed}.` : ''}`
    case 'video':
      return `${author}${author ? '. ' : ''}"${title}."${s.url ? ` ${s.url}.` : ''}`
    case 'journal':
    case 'article':
      return `${author}${author ? '. ' : ''}"${title}."${pub ? ` ${pub},` : ''} ${year}.`
    default: // book
      return `${author}${author ? '. ' : ''}${title}.${pub ? ` ${pub},` : ''} ${year}.`
  }
}
