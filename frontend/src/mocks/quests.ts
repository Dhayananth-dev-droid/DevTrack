import type { Quest, QuestHistoryItem } from '../types'
import { isoDaysAgo } from './shared'
import { PROBLEMS } from './problems'

const midnightProblem = PROBLEMS[0]

export const TODAYS_QUEST: Quest = {
  id: 'midnight-inventory',
  title: 'The Midnight Inventory',
  subtitle: 'A quiet bookshop. One duplicated ISBN. Twenty-five minutes before opening.',
  story: [
    'At 11:40 PM, the bookshop’s catalogue sync finishes with a warning. A returns box was scanned twice, and somewhere in the pile one ISBN now appears more than once.',
    'The morning stock count depends on finding that first repeat before the doors open. You have the arrival log, a warm cup of coffee, and one clean pass through the list.',
  ],
  objective: 'Return the first ISBN that appears more than once. If every ISBN is unique, return null.',
  difficulty: 'Medium',
  estimatedMinutes: 25,
  xp: 120,
  reward: '120 XP, one daily step, and progress toward the Independent Solver badge.',
  reflectionPrompt:
    'Without looking at your final code, explain how a hash set catches the first duplicate in one pass. What could go wrong if you checked for duplicates only after the loop?',
  topics: ['Hashing', 'Arrays'],
  problem: midnightProblem,
}

export const QUEST_HISTORY: QuestHistoryItem[] = [
  {
    id: 'lighthouse-log',
    title: 'The Lighthouse Log',
    theme: 'Sliding window',
    difficulty: 'Medium',
    completedAt: isoDaysAgo(3),
    xp: 110,
    reflection: 'I moved the left edge only when the repeated character was still inside the window.',
    kind: 'completed',
  },
  {
    id: 'recursive-fold',
    title: 'The Recursive Fold',
    theme: 'Recursion',
    difficulty: 'Medium',
    completedAt: isoDaysAgo(5),
    xp: 100,
    reflection: 'Writing the base case first made the recursive step feel obvious.',
    kind: 'completed',
  },
  {
    id: 'signal-in-noise',
    title: 'Signal in the Noise',
    theme: 'Sorting & searching',
    difficulty: 'Easy',
    completedAt: isoDaysAgo(8),
    xp: 80,
    reflection: 'Binary search was faster, but sorting first cost more than a hash set here.',
    kind: 'completed',
  },
  {
    id: 'queue-at-dawn',
    title: 'The Queue at Dawn',
    theme: 'Queues',
    difficulty: 'Easy',
    completedAt: isoDaysAgo(11),
    xp: 60,
    reflection: 'Came back after a break. Starting small made it easy to return.',
    kind: 'comeback',
  },
]

export const COMEBACK_QUEST = {
  title: 'A ten-minute warm-up',
  description:
    'Been away for a few days? Skip the long story today. Try Pair Sum, Three Ways with a fresh start and no streak penalty.',
  minutes: 10,
  href: '/practice?problem=pair-sum-three-ways',
}

export const DIFFICULTY_ADAPTATION = {
  label: 'Balanced',
  summary: 'You are ready for a medium step. Your last two reflections showed steady independence.',
  next: 'Next step: a medium quest with a shorter story. If you use all three hints today, tomorrow’s quest drops to easy.',
}
