import type { BadgeDefinition } from '../types'

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-problem',
    name: 'First Problem',
    description: 'You began the practice. One attempt is a real starting point.',
    criteria: 'Attempt your first practice problem.',
    icon: 'flag',
  },
  {
    id: 'first-quest',
    name: 'First Quest',
    description: 'You completed a story-driven quest from start to reflection.',
    criteria: 'Finish one daily quest and write a reflection.',
    icon: 'compass',
  },
  {
    id: 'array-explorer',
    name: 'Array Explorer',
    description: 'You worked through traversal, indexing, and frequency patterns.',
    criteria: 'Reach learning mastery in arrays and hashing.',
    icon: 'layers',
  },
  {
    id: 'recursion-rookie',
    name: 'Recursion Rookie',
    description: 'You can explain a base case and trust the recursive step.',
    criteria: 'Review recursion in Algorithm Memory.',
    icon: 'repeat',
  },
  {
    id: 'independent-solver',
    name: 'Independent Solver',
    description: 'You explained your reasoning without leaning on a full solution.',
    criteria: 'Complete a quest reflection without viewing the reference solution.',
    icon: 'shield',
  },
  {
    id: 'optimization-master',
    name: 'Optimization Master',
    description: 'You compared approaches by time, space, and trade-offs.',
    criteria: 'Mark an Optimization Arena comparison as reviewed.',
    icon: 'zap',
  },
  {
    id: 'consistency-champion',
    name: 'Consistency Champion',
    description: 'Small steps, repeated. You built a seven-day rhythm.',
    criteria: 'Reach a seven-day practice rhythm.',
    icon: 'flame',
  },
  {
    id: 'comeback-hero',
    name: 'Comeback Hero',
    description: 'You returned after a pause and started again without guilt.',
    criteria: 'Complete a comeback quest after a break.',
    icon: 'rotate-ccw',
  },
]

export const BADGE_EARNED_DATES: Record<string, string> = {
  'first-problem': '2026-11-08',
  'first-quest': '2026-11-09',
  'array-explorer': '2026-11-16',
  'consistency-champion': '2026-12-08',
}

export function getBadgeDefinition(id: string): BadgeDefinition | undefined {
  return BADGES.find((badge) => badge.id === id)
}
