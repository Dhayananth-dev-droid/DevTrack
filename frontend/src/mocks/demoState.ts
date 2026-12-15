import type { DemoState } from '../types'
import { readJson } from '../utils/storage'

export const DEMO_STATE_PREFIX = 'devtrack_demo_state_v1'

function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Starting state for the demo practice layer. These numbers are sample history so the
 * learning screens have something meaningful to show before a real progress API exists.
 */
export function createInitialDemoState(): DemoState {
  return {
    xp: 1840,
    completedQuestIds: [],
    reflections: {},
    dailyStepDate: null,
    dailyStepCount: 0,
    currentStreak: 4,
    bestStreak: 9,
    lastActiveDate: daysAgo(1),
    earnedBadgeIds: ['first-problem', 'first-quest', 'array-explorer', 'consistency-champion'],
    optimizationReviewedIds: [],
    revisionReviewedIds: [],
    thinkTraceReflection: '',
    assessment: null,
  }
}

export function getDemoStateKey(userId: number | null | undefined): string {
  return `${DEMO_STATE_PREFIX}:${userId ?? 'guest'}`
}

export function loadDemoState(userId: number | null | undefined): DemoState {
  const initial = createInitialDemoState()
  const stored = readJson<Partial<DemoState>>(getDemoStateKey(userId), {})
  return {
    ...initial,
    ...stored,
    reflections: { ...initial.reflections, ...(stored.reflections ?? {}) },
    earnedBadgeIds: Array.isArray(stored.earnedBadgeIds) ? stored.earnedBadgeIds : initial.earnedBadgeIds,
    completedQuestIds: Array.isArray(stored.completedQuestIds) ? stored.completedQuestIds : initial.completedQuestIds,
    optimizationReviewedIds: Array.isArray(stored.optimizationReviewedIds)
      ? stored.optimizationReviewedIds
      : initial.optimizationReviewedIds,
    revisionReviewedIds: Array.isArray(stored.revisionReviewedIds)
      ? stored.revisionReviewedIds
      : initial.revisionReviewedIds,
  }
}
