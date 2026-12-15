import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { BADGES, BADGE_EARNED_DATES } from '../mocks/badges'
import { createInitialDemoState, getDemoStateKey, loadDemoState } from '../mocks/demoState'
import type { Achievement, AssessmentResult, DemoState, LevelInfo } from '../types'
import { toLocalISODate } from '../utils/date'
import { getLevelInfo } from '../utils/levels'
import { useAuth } from './AuthContext'
import { writeJson } from '../utils/storage'

export interface RewardOutcome {
  awarded: boolean
  xpAwarded: number
  awardedBadges: string[]
  leveledUp: boolean
  newLevel: number
}

interface DemoContextValue {
  state: DemoState
  level: LevelInfo
  achievements: Achievement[]
  earnedAchievements: Achievement[]
  completedToday: boolean
  todayStepCount: number
  isQuestComplete: (questId: string) => boolean
  completeQuest: (input: { questId: string; xp: number; reflection: string; badgeIds?: string[] }) => RewardOutcome
  completeOptimization: (id: string, xp: number) => RewardOutcome
  completeRevision: (input: { conceptId: string; xp: number; badgeId?: string }) => RewardOutcome
  saveAssessment: (result: AssessmentResult) => void
  saveThinkTraceReflection: (text: string) => void
  resetDemoState: () => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

function yesterdayISO(): string {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return toLocalISODate(date)
}

/** Keep daily steps and streaks consistent without punishing a missed day harshly. */
function withDailyActivity(prev: DemoState, xp: number): DemoState {
  const today = toLocalISODate()
  const isNewDay = prev.dailyStepDate !== today
  let currentStreak = prev.currentStreak

  if (prev.lastActiveDate !== today) {
    currentStreak = prev.lastActiveDate === yesterdayISO() ? prev.currentStreak + 1 : 1
  }

  return {
    ...prev,
    xp: prev.xp + xp,
    dailyStepDate: today,
    dailyStepCount: isNewDay ? 1 : prev.dailyStepCount + 1,
    lastActiveDate: today,
    currentStreak,
    bestStreak: Math.max(prev.bestStreak, currentStreak),
  }
}

function withBadges(prev: DemoState, badgeIds: string[] | undefined): { state: DemoState; newlyEarned: string[] } {
  const newlyEarned = (badgeIds ?? []).filter((id) => !prev.earnedBadgeIds.includes(id))
  if (newlyEarned.length === 0) return { state: prev, newlyEarned }
  return { state: { ...prev, earnedBadgeIds: [...prev.earnedBadgeIds, ...newlyEarned] }, newlyEarned }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [state, setState] = useState<DemoState>(() => loadDemoState(userId))

  // Keep each real account's demo progress separate in this browser.
  useEffect(() => {
    setState(loadDemoState(userId))
  }, [userId])

  const commit = useCallback(
    (next: DemoState) => {
      setState(next)
      writeJson(getDemoStateKey(userId), next)
    },
    [userId],
  )

  const level = useMemo(() => getLevelInfo(state.xp), [state.xp])

  const achievements = useMemo<Achievement[]>(() => {
    const today = toLocalISODate()
    return BADGES.map((badge) => {
      const earned = state.earnedBadgeIds.includes(badge.id)
      return {
        ...badge,
        earned,
        earnedAt: earned ? (BADGE_EARNED_DATES[badge.id] ?? today) : undefined,
      }
    })
  }, [state.earnedBadgeIds])

  const earnedAchievements = useMemo(
    () =>
      achievements
        .filter((badge) => badge.earned)
        .sort((a, b) => (b.earnedAt ?? '').localeCompare(a.earnedAt ?? '')),
    [achievements],
  )

  const today = toLocalISODate()
  const completedToday = state.dailyStepDate === today && state.dailyStepCount > 0
  const todayStepCount = state.dailyStepDate === today ? state.dailyStepCount : 0

  const finishReward = useCallback(
    (nextWithActivity: DemoState, badgeIds: string[] | undefined, xp: number, prevLevel: number): RewardOutcome => {
      const { state: next, newlyEarned } = withBadges(nextWithActivity, badgeIds)
      commit(next)
      const nextLevel = getLevelInfo(next.xp).level
      return {
        awarded: true,
        xpAwarded: xp,
        awardedBadges: newlyEarned,
        leveledUp: nextLevel > prevLevel,
        newLevel: nextLevel,
      }
    },
    [commit],
  )

  const completeQuest = useCallback(
    ({ questId, xp, reflection, badgeIds }: { questId: string; xp: number; reflection: string; badgeIds?: string[] }) => {
      if (state.completedQuestIds.includes(questId)) {
        return { awarded: false, xpAwarded: 0, awardedBadges: [], leveledUp: false, newLevel: level.level }
      }
      const prevLevel = level.level
      const base: DemoState = {
        ...state,
        completedQuestIds: [...state.completedQuestIds, questId],
        reflections: { ...state.reflections, [questId]: reflection },
      }
      const next = withDailyActivity(base, xp)
      return finishReward(next, badgeIds, xp, prevLevel)
    },
    [state, level.level, finishReward],
  )

  const completeOptimization = useCallback(
    (id: string, xp: number) => {
      if (state.optimizationReviewedIds.includes(id)) {
        return { awarded: false, xpAwarded: 0, awardedBadges: [], leveledUp: false, newLevel: level.level }
      }
      const prevLevel = level.level
      const base: DemoState = {
        ...state,
        optimizationReviewedIds: [...state.optimizationReviewedIds, id],
      }
      const next = withDailyActivity(base, xp)
      return finishReward(next, ['optimization-master'], xp, prevLevel)
    },
    [state, level.level, finishReward],
  )

  const completeRevision = useCallback(
    ({ conceptId, xp, badgeId }: { conceptId: string; xp: number; badgeId?: string }) => {
      if (state.revisionReviewedIds.includes(conceptId)) {
        return { awarded: false, xpAwarded: 0, awardedBadges: [], leveledUp: false, newLevel: level.level }
      }
      const prevLevel = level.level
      const base: DemoState = {
        ...state,
        revisionReviewedIds: [...state.revisionReviewedIds, conceptId],
      }
      const next = withDailyActivity(base, xp)
      return finishReward(next, badgeId ? [badgeId] : [], xp, prevLevel)
    },
    [state, level.level, finishReward],
  )

  const isQuestComplete = useCallback(
    (questId: string) => state.completedQuestIds.includes(questId),
    [state.completedQuestIds],
  )

  const saveAssessment = useCallback(
    (result: AssessmentResult) => {
      commit({ ...state, assessment: result })
    },
    [commit, state],
  )

  const saveThinkTraceReflection = useCallback(
    (text: string) => {
      commit({ ...state, thinkTraceReflection: text })
    },
    [commit, state],
  )

  const resetDemoState = useCallback(() => {
    commit(createInitialDemoState())
  }, [commit])

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      level,
      achievements,
      earnedAchievements,
      completedToday,
      todayStepCount,
      isQuestComplete,
      completeQuest,
      completeOptimization,
      completeRevision,
      saveAssessment,
      saveThinkTraceReflection,
      resetDemoState,
    }),
    [
      state,
      level,
      achievements,
      earnedAchievements,
      completedToday,
      todayStepCount,
      isQuestComplete,
      completeQuest,
      completeOptimization,
      completeRevision,
      saveAssessment,
      saveThinkTraceReflection,
      resetDemoState,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext)
  if (!context) throw new Error('useDemo must be used inside DemoProvider')
  return context
}
