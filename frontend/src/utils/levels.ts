import type { LevelInfo } from '../types'

export const LEVELS: { level: number; title: string; minXp: number }[] = [
  { level: 1, title: 'First Step', minXp: 0 },
  { level: 2, title: 'Getting Going', minXp: 250 },
  { level: 3, title: 'Pattern Spotter', minXp: 600 },
  { level: 4, title: 'Steady Practitioner', minXp: 1100 },
  { level: 5, title: 'Independent Builder', minXp: 1700 },
  { level: 6, title: 'Systems Thinker', minXp: 2500 },
  { level: 7, title: 'Problem Solver', minXp: 3500 },
  { level: 8, title: 'Deep Practitioner', minXp: 4800 },
]

export function getLevelInfo(xp: number): LevelInfo {
  let index = 0
  LEVELS.forEach((entry, i) => {
    if (xp >= entry.minXp) index = i
  })
  const current = LEVELS[index]
  const next = LEVELS[index + 1] ?? null
  const xpToNext = next ? Math.max(0, next.minXp - xp) : 0
  const progressPercent = next
    ? Math.min(100, Math.max(0, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)))
    : 100

  return {
    level: current.level,
    title: current.title,
    xp,
    levelFloorXp: current.minXp,
    nextLevelXp: next ? next.minXp : null,
    progressPercent,
    xpToNext,
  }
}

export function getStartingLevelLabel(track: 'Beginner' | 'Intermediate' | 'Advanced'): string {
  if (track === 'Beginner') return 'Foundations path'
  if (track === 'Intermediate') return 'Applied patterns path'
  return 'Optimization path'
}
