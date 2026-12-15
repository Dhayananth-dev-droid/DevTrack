import type { AssessmentQuestion, AssessmentTrack } from '../types'

export interface AssessmentTrackOption {
  id: AssessmentTrack
  title: string
  description: string
  signal: string
}

export const ASSESSMENT_TRACKS: AssessmentTrackOption[] = [
  {
    id: 'Beginner',
    title: 'Beginner',
    description: 'New to coding, or returning after a long break.',
    signal: 'Start with foundations and build confidence first.',
  },
  {
    id: 'Intermediate',
    title: 'Intermediate',
    description: 'Comfortable with loops, arrays, and basic recursion.',
    signal: 'Start with applied patterns and trade-offs.',
  },
  {
    id: 'Advanced',
    title: 'Advanced',
    description: 'Confident with data structures and complexity analysis.',
    signal: 'Start with optimization and harder patterns.',
  },
]

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'assessment-recursion',
    skill: 'Recursion & tracing',
    prompt: 'What does this function return for mystery(3)?',
    code: `def mystery(n):
    if n == 0:
        return 0
    return n + mystery(n - 1)`,
    options: ['3', '6', '0', 'It never stops'],
    correctIndex: 1,
    explanation:
      'mystery(3) = 3 + mystery(2) = 3 + 2 + 1 + mystery(0) = 6. The base case stops the chain at 0.',
  },
  {
    id: 'assessment-hashing',
    skill: 'Complexity & data structures',
    prompt: 'An array has n integers. You want to check whether any value appears twice. Which approach is expected to scale best as n grows?',
    options: [
      'Compare every pair of values: O(n²)',
      'Sort the array and scan adjacent values: O(n log n)',
      'Insert into a hash set and stop on a repeat: average O(n)',
      'Reverse the array and compare both ends',
    ],
    correctIndex: 2,
    explanation:
      'A hash set detects a repeat during one pass, using average O(n) time and O(n) extra space. Sorting also works, but takes O(n log n) time.',
  },
  {
    id: 'assessment-window',
    skill: 'Sliding window',
    prompt: 'What does best equal after this function processes s = "abba"?',
    code: `left = 0
best = 0
last = {}
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)`,
    options: ['2', '3', '4', '1'],
    correctIndex: 0,
    explanation:
      'The windows are “a”, then “ab”, then “b” after the second b moves left to index 2, then “ba”. The longest unique window has length 2.',
  },
]
