/**
 * Turn free-form notes into study materials — flashcards, a summary, a vocab
 * list, and quiz questions. Heuristic and deterministic (no LLM): it mines
 * "Term: definition" and "X is Y" patterns, which is how most class notes read.
 * The same output shape is what an Anthropic call would return, so this can be
 * upgraded later without touching the UI.
 */

export interface Pair {
  term: string
  def: string
}

export interface StudyMaterials {
  flashcards: { front: string; back: string }[]
  vocab: Pair[]
  summary: string
  quiz: { question: string; answer: string }[]
}

function sentences(text: string): string[] {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12)
}

/** Extract term/definition pairs from note lines. */
export function extractPairs(body: string): Pair[] {
  const pairs: Pair[] = []
  const seen = new Set<string>()
  for (const raw of body.split(/\n+/)) {
    const line = raw.trim().replace(/^[-*•]\s*/, '')
    if (line.length < 6) continue

    let term = ''
    let def = ''

    const colon = line.match(/^([^:]{2,60}?):\s+(.{4,})$/)
    const isare = line.match(/^(.{2,60}?)\s+(?:is|are|means|refers to)\s+(.{4,})$/i)
    if (colon) {
      term = colon[1]
      def = colon[2]
    } else if (isare) {
      term = isare[1]
      def = isare[2].replace(/\.$/, '')
    } else {
      continue
    }

    term = term.trim().replace(/\.$/, '')
    const key = term.toLowerCase()
    if (term.length > 60 || seen.has(key)) continue
    seen.add(key)
    pairs.push({ term, def: def.trim() })
  }
  return pairs
}

/** A question form for a term ("What is X?" / "Define X."). */
function toQuestion(term: string): string {
  const short = term.length <= 40
  return short ? `What is ${term}?` : `Explain: ${term}`
}

export function generateStudyMaterials(body: string): StudyMaterials {
  const pairs = extractPairs(body)
  const sents = sentences(body)

  const flashcards = pairs.map((p) => ({
    front: toQuestion(p.term),
    back: p.def,
  }))

  // Fall back to sentence-based cloze cards if the note isn't structured.
  if (flashcards.length < 2 && sents.length >= 2) {
    for (const s of sents.slice(0, 6)) {
      const words = s.split(' ')
      const keyIdx = words.findIndex((w) => /^[A-Z][a-z]{3,}/.test(w))
      if (keyIdx >= 0) {
        const answer = words[keyIdx].replace(/[.,;:]$/, '')
        const front = words
          .map((w, i) => (i === keyIdx ? '_____' : w))
          .join(' ')
        flashcards.push({ front, back: answer })
      }
    }
  }

  const summary =
    sents.slice(0, 3).join(' ') || body.slice(0, 240)

  const quiz = pairs.slice(0, 8).map((p) => ({
    question: toQuestion(p.term),
    answer: p.def,
  }))

  return { flashcards, vocab: pairs, summary, quiz }
}
