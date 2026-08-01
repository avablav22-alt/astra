/** A tiny built-in college dataset + deterministic matcher for College Match. */
import type { CollegeTier } from '#/data/types'

export interface CollegeRecord {
  name: string
  medianGpa: number // unweighted-ish reference
  size: 'small' | 'medium' | 'large'
  tags: string[]
  setting: 'urban' | 'suburban' | 'college town'
}

export const COLLEGES: CollegeRecord[] = [
  { name: 'Stanford University', medianGpa: 3.95, size: 'medium', setting: 'suburban', tags: ['stem', 'cs', 'research', 'entrepreneurship'] },
  { name: 'MIT', medianGpa: 3.96, size: 'medium', setting: 'urban', tags: ['stem', 'cs', 'engineering', 'research'] },
  { name: 'UC Berkeley', medianGpa: 3.9, size: 'large', setting: 'urban', tags: ['stem', 'cs', 'public', 'research', 'activism'] },
  { name: 'University of Michigan', medianGpa: 3.85, size: 'large', setting: 'college town', tags: ['stem', 'business', 'sports', 'research'] },
  { name: 'Carnegie Mellon', medianGpa: 3.9, size: 'medium', setting: 'urban', tags: ['cs', 'engineering', 'arts', 'robotics'] },
  { name: 'Northwestern', medianGpa: 3.9, size: 'medium', setting: 'suburban', tags: ['journalism', 'business', 'arts', 'research'] },
  { name: 'NYU', medianGpa: 3.7, size: 'large', setting: 'urban', tags: ['arts', 'business', 'journalism', 'film'] },
  { name: 'UCLA', medianGpa: 3.9, size: 'large', setting: 'urban', tags: ['stem', 'arts', 'public', 'sports'] },
  { name: 'Georgia Tech', medianGpa: 3.9, size: 'large', setting: 'urban', tags: ['stem', 'engineering', 'cs', 'robotics'] },
  { name: 'Boston University', medianGpa: 3.7, size: 'large', setting: 'urban', tags: ['journalism', 'business', 'stem', 'communications'] },
  { name: 'Purdue University', medianGpa: 3.7, size: 'large', setting: 'college town', tags: ['engineering', 'stem', 'aviation'] },
  { name: 'Arizona State', medianGpa: 3.4, size: 'large', setting: 'suburban', tags: ['business', 'stem', 'innovation'] },
  { name: 'Ohio State', medianGpa: 3.6, size: 'large', setting: 'college town', tags: ['business', 'stem', 'sports'] },
  { name: 'UC Davis', medianGpa: 3.8, size: 'large', setting: 'college town', tags: ['stem', 'biology', 'agriculture', 'public'] },
]

export const INTEREST_TAGS = [
  'stem', 'cs', 'engineering', 'business', 'arts', 'journalism',
  'research', 'sports', 'robotics', 'public',
]

export interface MatchResult extends CollegeRecord {
  tier: CollegeTier
  fit: number // 0–100
}

function tierFor(gpa: number, median: number): CollegeTier {
  if (gpa >= median + 0.08) return 'safety'
  if (gpa >= median - 0.12) return 'target'
  return 'reach'
}

export function matchColleges(
  gpaUnweighted: number,
  interests: string[],
  size?: CollegeRecord['size'],
): MatchResult[] {
  return COLLEGES.map((c) => {
    const overlap = c.tags.filter((t) => interests.includes(t)).length
    const interestScore = interests.length
      ? (overlap / Math.min(interests.length, c.tags.length)) * 60
      : 30
    const sizeScore = size ? (c.size === size ? 20 : 0) : 10
    // Closer GPA fit scores higher (sweet spot around the median).
    const gpaDelta = Math.abs(gpaUnweighted - c.medianGpa)
    const gpaScore = Math.max(0, 20 - gpaDelta * 40)
    return {
      ...c,
      tier: tierFor(gpaUnweighted, c.medianGpa),
      fit: Math.round(Math.min(100, interestScore + sizeScore + gpaScore)),
    }
  }).sort((a, b) => b.fit - a.fit)
}
