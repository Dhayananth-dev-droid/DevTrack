import type { MemoryConcept, RevisionChallenge, RevisitQuestion, WeakTopic } from '../types'
import { isoDaysAgo, isoDaysFromNow } from './shared'

export const MEMORY_CONCEPTS: MemoryConcept[] = [
  {
    id: 'hashing',
    name: 'Hashing',
    summary: 'Store what you have seen so you can answer “is this here?” without scanning again.',
    keyIdea: 'A set handles membership. A map handles membership plus a value, such as an index or a count.',
    commonTrap: 'Forgetting that average O(1) is not a worst-case guarantee, or using a set when you also need the index.',
    lastReviewed: isoDaysAgo(4),
    nextReview: isoDaysFromNow(0),
    intervalLabel: 'Due today',
    status: 'due',
    strength: 68,
    linkedProblemSlug: 'first-duplicate-isbn',
  },
  {
    id: 'recursion',
    name: 'Recursion',
    summary: 'Solve a problem by trusting a smaller version of the same problem, with a clear stopping point.',
    keyIdea: 'Write the base case first. Then make sure every recursive call moves toward it.',
    commonTrap: 'Returning the wrong value from the base case. A stopping call is not automatically the right answer.',
    lastReviewed: isoDaysAgo(6),
    nextReview: isoDaysFromNow(0),
    intervalLabel: 'Due today',
    status: 'due',
    strength: 41,
    linkedProblemSlug: 'trace-the-call-stack',
  },
  {
    id: 'arrays',
    name: 'Arrays',
    summary: 'Contiguous storage with O(1) index access and O(n) insertion or deletion in the middle.',
    keyIdea: 'When order matters, ask whether one pass from left to right can maintain the information you need.',
    commonTrap: 'Nested scans that repeat work you could remember from an earlier step.',
    lastReviewed: isoDaysAgo(1),
    nextReview: isoDaysFromNow(2),
    intervalLabel: 'In 2 days',
    status: 'upcoming',
    strength: 82,
    linkedProblemSlug: 'pair-sum-three-ways',
  },
  {
    id: 'sliding-window',
    name: 'Sliding Window',
    summary: 'Maintain a contiguous range whose edges only move forward.',
    keyIdea: 'Decide what makes a window valid. When it becomes invalid, move the left edge as little as possible.',
    commonTrap: 'Moving left to the repeated character’s index instead of one position past it.',
    lastReviewed: isoDaysAgo(2),
    nextReview: isoDaysFromNow(1),
    intervalLabel: 'Tomorrow',
    status: 'upcoming',
    strength: 48,
    linkedProblemSlug: 'longest-unique-window',
  },
  {
    id: 'sorting',
    name: 'Sorting',
    summary: 'Paying O(n log n) once to make ordering, pairing, or binary search easier afterward.',
    keyIdea: 'Sort when order unlocks a simpler scan or when the output itself must be ordered.',
    commonTrap: 'Sorting by reflex when unsorted data lets a hash map finish in one pass.',
    lastReviewed: isoDaysAgo(3),
    nextReview: isoDaysFromNow(4),
    intervalLabel: 'In 4 days',
    status: 'upcoming',
    strength: 71,
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    summary: 'Nodes connected by pointers. Good for constant-time insertion when you already hold the node.',
    keyIdea: 'Draw the pointers before and after each rewire. A dummy head removes many edge cases.',
    commonTrap: 'Losing the rest of the list by changing a next pointer before saving it.',
    lastReviewed: isoDaysAgo(9),
    nextReview: isoDaysFromNow(6),
    intervalLabel: 'In 6 days',
    status: 'upcoming',
    strength: 32,
  },
]

export const REVISION_CHALLENGES: RevisionChallenge[] = [
  {
    id: 'challenge-hashing',
    conceptId: 'hashing',
    conceptName: 'Hashing',
    question: 'You need to find the first duplicate in a list while scanning left to right. Which structure gives the simplest one-pass check?',
    options: [
      'A sorted copy of the list',
      'A hash set of the values seen so far',
      'A stack of every value',
      'A second pass that checks every pair',
    ],
    correctIndex: 1,
    explanation:
      'A hash set answers “have I seen this value?” in average O(1) while keeping the left-to-right order of the scan. Sorting would lose which occurrence came first.',
  },
  {
    id: 'challenge-recursion',
    conceptId: 'recursion',
    conceptName: 'Recursion',
    question: 'A recursive function has no base case. What is the most likely result?',
    options: [
      'It returns the wrong type',
      'It runs faster because there is less code',
      'It calls itself until the call stack overflows',
      'It automatically returns 0',
    ],
    correctIndex: 2,
    explanation:
      'Without a base case, every call makes another call. The call stack keeps growing until the runtime stops the program.',
  },
  {
    id: 'challenge-sliding-window',
    conceptId: 'sliding-window',
    conceptName: 'Sliding Window',
    question:
      'In the longest unique substring problem, you meet a repeated character whose previous index is still inside the window. Where should the left edge move?',
    options: [
      'Back to the start of the string',
      'One position right of the previous copy',
      'To the repeated character’s current index',
      'It should not move',
    ],
    correctIndex: 1,
    explanation:
      'Everything up to and including the previous copy must leave the window, so left becomes previousIndex + 1. Moving it to the current index would skip a valid shorter window.',
  },
]

export const REVISIT_QUESTIONS: RevisitQuestion[] = [
  {
    title: 'Trace the Call Stack',
    slug: 'trace-the-call-stack',
    topic: 'Recursion',
    reason: 'Your base-case reasoning is still forming.',
    lastAttempt: '3 days ago · 2 hints used',
  },
  {
    title: 'Longest Unique Window',
    slug: 'longest-unique-window',
    topic: 'Sliding Window',
    reason: 'You solved it, but the left-edge update took two tries.',
    lastAttempt: '5 days ago · 1 hint used',
  },
  {
    title: 'First Duplicate ISBN',
    slug: 'first-duplicate-isbn',
    topic: 'Hashing',
    reason: 'A quick revisit will keep this pattern fresh.',
    lastAttempt: '8 days ago · solved independently',
  },
]

export const WEAK_TOPICS: WeakTopic[] = [
  { topic: 'Recursion', mastery: 41, signal: 'Base-case errors on 2 of the last 3 attempts.' },
  { topic: 'Trees', mastery: 22, signal: 'Locked behind recursion and linked lists.' },
  { topic: 'Sliding Window', mastery: 48, signal: 'Left-edge updates still take more than one try.' },
  { topic: 'Linked Lists', mastery: 32, signal: 'Pointer rewiring has not been practised recently.' },
]
