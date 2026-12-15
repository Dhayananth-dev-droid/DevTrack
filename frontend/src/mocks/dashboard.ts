import type {
  ActivityDay,
  ConceptMasteryPoint,
  DashboardData,
  Recommendation,
  SkillProgressionPoint,
  SolvedAttemptedPoint,
} from '../types'
import { getRecentDays } from './shared'
import { SKILL_INDICATORS } from './skills'

/** Minutes per day for the 14-day consistency view, oldest first. A break is allowed. */
export const BASE_ACTIVITY_MINUTES = [25, 0, 25, 35, 15, 20, 40, 30, 0, 35, 30, 25, 20, 30, 0]

export function buildActivity(minutesByDay: number[]): ActivityDay[] {
  const days = getRecentDays(minutesByDay.length)
  return days.map((day, index) => {
    const minutes = minutesByDay[index] ?? 0
    return {
      day: day.weekdayShort,
      date: day.date,
      steps: minutes > 0 ? 1 : 0,
      minutes,
    }
  })
}

export const SKILL_PROGRESSION: SkillProgressionPoint[] = [
  { week: 'Week 1', problemSolving: 52, independence: 35, efficiency: 37 },
  { week: 'Week 2', problemSolving: 56, independence: 39, efficiency: 40 },
  { week: 'Week 3', problemSolving: 61, independence: 44, efficiency: 43 },
  { week: 'Week 4', problemSolving: 64, independence: 50, efficiency: 48 },
  { week: 'Week 5', problemSolving: 68, independence: 56, efficiency: 52 },
  { week: 'This week', problemSolving: 72, independence: 61, efficiency: 58 },
]

export const SOLVED_ATTEMPTED: SolvedAttemptedPoint[] = [
  { week: 'Week 1', attempted: 6, solved: 3 },
  { week: 'Week 2', attempted: 7, solved: 5 },
  { week: 'Week 3', attempted: 6, solved: 4 },
  { week: 'Week 4', attempted: 8, solved: 6 },
  { week: 'Week 5', attempted: 7, solved: 5 },
  { week: 'This week', attempted: 7, solved: 5 },
]

export const CONCEPT_MASTERY: ConceptMasteryPoint[] = [
  { concept: 'Arrays', mastery: 82, fullMark: 100 },
  { concept: 'Strings', mastery: 74, fullMark: 100 },
  { concept: 'Hashing', mastery: 68, fullMark: 100 },
  { concept: 'Searching', mastery: 62, fullMark: 100 },
  { concept: 'Recursion', mastery: 41, fullMark: 100 },
  { concept: 'Trees', mastery: 22, fullMark: 100 },
]

export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'recursion-call-stack',
    title: 'Trace the Call Stack',
    topic: 'Recursion',
    difficulty: 'Medium',
    estimatedMinutes: 20,
    reason: 'Recommended because you recently struggled with recursion base cases.',
    slug: 'trace-the-call-stack',
    kind: 'core',
  },
  {
    id: 'sliding-window-longest',
    title: 'Longest Unique Window',
    topic: 'Sliding Window',
    difficulty: 'Medium',
    estimatedMinutes: 30,
    reason: 'Recommended because your sliding-window practice is ready for a fresh challenge.',
    slug: 'longest-unique-window',
    kind: 'stretch',
  },
  {
    id: 'arrays-pair-sum',
    title: 'Pair Sum, Three Ways',
    topic: 'Arrays',
    difficulty: 'Easy',
    estimatedMinutes: 20,
    reason: 'Recommended because you solved this with hashing before. Try the two-pointer approach next.',
    slug: 'pair-sum-three-ways',
    kind: 'review',
  },
]

export const DASHBOARD_DATA: DashboardData = {
  skillIndicators: SKILL_INDICATORS,
  recommendations: RECOMMENDATIONS,
  skillProgression: SKILL_PROGRESSION,
  solvedAttempted: SOLVED_ATTEMPTED,
  conceptMastery: CONCEPT_MASTERY,
  consistency: buildActivity(BASE_ACTIVITY_MINUTES),
  activity: {
    problemsAttempted: 41,
    problemsSolved: 28,
    questsCompleted: 14,
    minutesThisWeek: BASE_ACTIVITY_MINUTES.slice(-7).reduce((total, minutes) => total + minutes, 0),
    reflectionStreak: 6,
  },
}
