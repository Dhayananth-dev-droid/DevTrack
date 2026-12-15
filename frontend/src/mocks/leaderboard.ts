import type { LeaderboardEntry, LeaderboardMetric, LeaderboardMetricKey } from '../types'
import { getCircleForXp } from '../utils/community'
import { COMMUNITY_AUTHORS } from './community'

export const LEADERBOARD_METRICS: LeaderboardMetric[] = [
  {
    key: 'xp',
    label: 'XP',
    description: 'Earned from quests, reflections, and reviewed optimization comparisons.',
    unit: 'XP',
  },
  {
    key: 'quests',
    label: 'Quest completion',
    description: 'Daily story quests finished, including the reflection step.',
    unit: 'quests',
  },
  {
    key: 'consistency',
    label: 'Consistency',
    description: 'Current gentle practice rhythm. A missed day never erases past effort.',
    unit: 'day rhythm',
  },
  {
    key: 'growth',
    label: 'Skill growth',
    description: 'Improvement across separate skill signals in the last 30 days.',
    unit: 'points gained',
  },
  {
    key: 'independence',
    label: 'Independence',
    description: 'A separate signal for solving with fewer hints and more honest first attempts.',
    unit: 'index',
  },
]

type Metrics = Record<LeaderboardMetricKey, number>

function makeEntry(handle: string, circle: string, metrics: Metrics): LeaderboardEntry {
  const author = COMMUNITY_AUTHORS[handle]
  if (!author) throw new Error(`Missing community author for leaderboard handle: ${handle}`)
  return {
    handle,
    displayName: author.displayName,
    avatarTone: author.avatarTone,
    circle,
    level: author.level,
    metrics,
  }
}

export const LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  makeEntry('sam-starts', 'First steps', { xp: 320, quests: 4, consistency: 3, growth: 24, independence: 48 }),
  makeEntry('iris-first', 'First steps', { xp: 410, quests: 5, consistency: 4, growth: 21, independence: 52 }),
  makeEntry('ben-codes', 'First steps', { xp: 240, quests: 3, consistency: 2, growth: 19, independence: 44 }),
  makeEntry('maya-builds', 'Building rhythm', { xp: 2140, quests: 16, consistency: 11, growth: 18, independence: 74 }),
  makeEntry('arjun-dev', 'Building rhythm', { xp: 2050, quests: 18, consistency: 9, growth: 14, independence: 69 }),
  makeEntry('lena-codes', 'Building rhythm', { xp: 1780, quests: 13, consistency: 6, growth: 22, independence: 61 }),
  makeEntry('theo-debugs', 'Building rhythm', { xp: 1240, quests: 11, consistency: 4, growth: 12, independence: 55 }),
  makeEntry('noor-thinks', 'Deep practice', { xp: 3720, quests: 28, consistency: 21, growth: 9, independence: 86 }),
  makeEntry('priya-patterns', 'Deep practice', { xp: 2980, quests: 23, consistency: 12, growth: 16, independence: 80 }),
  makeEntry('marco-loops', 'Deep practice', { xp: 3560, quests: 25, consistency: 8, growth: 11, independence: 77 }),
]

export { getCircleForXp }

/** The entry for the signed-in user. The page replaces these numbers with live demo state. */
export function getOwnLeaderboardEntry(xp = 1840, currentStreak = 4): LeaderboardEntry {
  return {
    handle: 'you',
    displayName: 'You',
    avatarTone: 'indigo',
    circle: getCircleForXp(xp),
    level: 5,
    metrics: { xp, quests: 14, consistency: currentStreak, growth: 15, independence: 61 },
    isYou: true,
  }
}
