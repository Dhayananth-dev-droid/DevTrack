import { cloneMock, mockDelay } from './mockUtils'
import { LEADERBOARD_ENTRIES, LEADERBOARD_METRICS, getOwnLeaderboardEntry } from '../mocks/leaderboard'
import type { LeaderboardEntry, LeaderboardMetric } from '../types'

export interface LeaderboardData {
  metrics: LeaderboardMetric[]
  entries: LeaderboardEntry[]
}

export const leaderboardService = {
  async getLeaderboard(): Promise<LeaderboardData> {
    await mockDelay(240)
    return cloneMock({ metrics: LEADERBOARD_METRICS, entries: LEADERBOARD_ENTRIES })
  },

  getOwnEntry(xp: number, currentStreak: number): LeaderboardEntry {
    return getOwnLeaderboardEntry(xp, currentStreak)
  },
}
