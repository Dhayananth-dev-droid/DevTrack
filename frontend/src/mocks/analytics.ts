import type { AnalyticsData } from '../types'
import { BASE_ACTIVITY_MINUTES, CONCEPT_MASTERY, SKILL_PROGRESSION, SOLVED_ATTEMPTED, buildActivity } from './dashboard'

const consistency = buildActivity(BASE_ACTIVITY_MINUTES)

export const ANALYTICS_DATA: AnalyticsData = {
  attempted: 41,
  solved: 28,
  questsCompleted: 14,
  activeDays: consistency.filter((day) => day.minutes > 0).length,
  minutesPracticed: consistency.reduce((total, day) => total + day.minutes, 0),
  independence: {
    hintsPerProblem: 1.6,
    soloSolves: 13,
    problemsWithHints: 15,
    reflectionsWritten: 12,
    trend: [
      { week: 'Week 1', soloSolves: 1, hintsPerProblem: 2.4 },
      { week: 'Week 2', soloSolves: 2, hintsPerProblem: 2.1 },
      { week: 'Week 3', soloSolves: 2, hintsPerProblem: 1.8 },
      { week: 'Week 4', soloSolves: 3, hintsPerProblem: 1.5 },
      { week: 'Week 5', soloSolves: 3, hintsPerProblem: 1.3 },
      { week: 'This week', soloSolves: 2, hintsPerProblem: 1.2 },
    ],
  },
  efficiency: {
    comparisonsCompleted: 2,
    comparisonsSuggested: 4,
    complexityComfort: [
      { label: 'Recognizes avoidable O(n²) work', value: 78 },
      { label: 'Explains O(n log n) vs O(n)', value: 64 },
      { label: 'Chooses space-for-time trade-offs', value: 58 },
      { label: 'Spots a sliding-window fit', value: 46 },
    ],
    note: 'Based on reviewed comparisons and reflection notes. Not a timed benchmark yet.',
  },
  languageUsage: [
    { language: 'python', label: 'Python', share: 48, note: 'Most practice submissions and reflections.' },
    { language: 'cpp', label: 'C++', share: 27, note: 'Growing use for arrays and recursion.' },
    { language: 'java', label: 'Java', share: 16, note: 'Occasional practice and reading.' },
    { language: 'c', label: 'C', share: 9, note: 'Early pointer drills.' },
  ],
  concepts: [
    { concept: 'Arrays', mastery: 82, attempted: 11, solved: 9, status: 'strong' },
    { concept: 'Strings', mastery: 74, attempted: 8, solved: 6, status: 'strong' },
    { concept: 'Hashing', mastery: 68, attempted: 7, solved: 5, status: 'developing' },
    { concept: 'Sorting', mastery: 71, attempted: 5, solved: 4, status: 'strong' },
    { concept: 'Searching', mastery: 62, attempted: 5, solved: 3, status: 'developing' },
    { concept: 'Sliding Window', mastery: 48, attempted: 4, solved: 2, status: 'developing' },
    { concept: 'Recursion', mastery: 41, attempted: 4, solved: 1, status: 'weak' },
    { concept: 'Trees', mastery: 22, attempted: 2, solved: 0, status: 'weak' },
  ],
  consistency: consistency.map(({ day, date, minutes }) => ({ day, date, minutes, active: minutes > 0 })),
  growth: {
    skillProgression: SKILL_PROGRESSION,
    conceptGrowth: [
      { concept: 'Arrays', before: 56, now: 82 },
      { concept: 'Hashing', before: 42, now: 68 },
      { concept: 'Sliding Window', before: 24, now: 48 },
      { concept: 'Recursion', before: 30, now: 41 },
    ],
    timeline: SOLVED_ATTEMPTED.map((week, index) => ({
      week: week.week,
      solved: week.solved,
      attempted: week.attempted,
      independence: SKILL_PROGRESSION[index]?.independence ?? 0,
    })),
  },
  strengths: [
    {
      title: 'Array and frequency thinking',
      evidence: '9 of 11 array problems solved, and the first-duplicate reflection shows a clear one-pass hash-set model.',
    },
    {
      title: 'Explaining trade-offs',
      evidence: 'Two optimization comparisons were reviewed with complete time and space explanations.',
    },
    {
      title: 'Writing reflections',
      evidence: '12 reflections written across 14 completed quests, including one after a failed attempt.',
    },
  ],
  focusAreas: [
    {
      title: 'Recursion base cases',
      evidence: 'One of four recursion attempts passed. Both attempts on Trace the Call Stack needed a hint about the stopping value.',
    },
    {
      title: 'Sliding-window left edge',
      evidence: 'Correct solutions arrived, but left-edge updates took more than one try in the last two attempts.',
    },
    {
      title: 'Tree traversal intuition',
      evidence: 'Trees remain mostly locked behind recursion and linked lists. Only two introductory problems were attempted.',
    },
  ],
  suggestions: [
    {
      title: 'Try recursion with Hint 1 locked',
      detail: 'Give Trace the Call Stack one honest attempt before opening any hint. Write the base case as a sentence first.',
      linkedLabel: 'Open Trace the Call Stack',
      linkedTo: '/practice?problem=trace-the-call-stack',
    },
    {
      title: 'Do a two-minute recursion review',
      detail: 'The base-case and call-stack cards are due today. A short retrieval check is enough to keep them warm.',
      linkedLabel: 'Open Algorithm Memory',
      linkedTo: '/memory',
    },
    {
      title: 'Compare two sliding-window approaches',
      detail: 'Look at why rebuilding the window is O(n²) while moving the left edge once is O(n).',
      linkedLabel: 'Open Optimization Arena',
      linkedTo: '/optimization?case=opt-longest-window',
    },
  ],
}

export { CONCEPT_MASTERY }
