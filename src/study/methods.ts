import type { LucideIcon } from 'lucide-react'
import {
  Brain,
  Layers,
  Repeat,
  Shuffle,
  Timer,
  Zap,
} from 'lucide-react'

export interface StudyMethod {
  id: string
  name: string
  icon: LucideIcon
  tagline: string
  how: string
  /** Which built-in tool this method launches. */
  tool: 'flashcards' | 'timer' | 'notes'
}

export const studyMethods: StudyMethod[] = [
  {
    id: 'active-recall',
    name: 'Active Recall',
    icon: Brain,
    tagline: 'Test yourself instead of rereading.',
    how: 'Close the notes and try to retrieve the answer from memory. The effort of recall is what builds durable memory — rereading only feels productive.',
    tool: 'flashcards',
  },
  {
    id: 'spaced-repetition',
    name: 'Spaced Repetition',
    icon: Repeat,
    tagline: 'Review right before you forget.',
    how: 'Revisit material at growing intervals. Astra schedules each flashcard automatically, so cards you find hard come back sooner and easy ones drift further out.',
    tool: 'flashcards',
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro',
    icon: Timer,
    tagline: '25 minutes on, 5 minutes off.',
    how: 'Work in focused sprints with short breaks. It caps mental fatigue and makes starting easy — you only have to commit to 25 minutes.',
    tool: 'timer',
  },
  {
    id: 'interleaving',
    name: 'Interleaving',
    icon: Shuffle,
    tagline: 'Mix topics instead of blocking one.',
    how: 'Rather than drilling one subject for hours, rotate between related topics. It feels harder but dramatically improves your ability to tell problems apart.',
    tool: 'flashcards',
  },
  {
    id: 'feynman',
    name: 'Feynman Technique',
    icon: Zap,
    tagline: 'Explain it like you\'re teaching it.',
    how: 'Write an explanation of the concept in plain language, as if to a younger student. Wherever you get stuck is exactly what you don\'t yet understand.',
    tool: 'notes',
  },
  {
    id: 'leitner',
    name: 'Leitner System',
    icon: Layers,
    tagline: 'Boxes that sort cards by mastery.',
    how: 'Cards move between boxes based on whether you got them right. It\'s the physical ancestor of spaced repetition — Astra runs a smarter version for you.',
    tool: 'flashcards',
  },
]
