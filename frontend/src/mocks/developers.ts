import { LANGUAGES } from '../constants/languages'
import type {
  CommunityAuthor,
  DeveloperProfile,
  Language,
  SkillDimensionKey,
  SkillNode,
  SkillState,
} from '../types'
import { getCircleForXp } from '../utils/community'
import { getLevelInfo } from '../utils/levels'
import { BASE_ACTIVITY_MINUTES, CONCEPT_MASTERY, buildActivity } from './dashboard'
import { SKILL_INDICATORS, SKILL_NODES } from './skills'

interface TimelineSeed {
  period: string
  headline: string
  detail: string
  tag: string
}

interface ProfileSeed {
  handle: string
  role: string
  bio: string
  joinedLabel: string
  xp: number
  currentStreak: number
  bestStreak: number
  badges: string[]
  languages: { language: Language; comfort: number; note: string }[]
  mastery: Record<string, number>
  scores: Record<SkillDimensionKey, number>
  indicatorNotes?: Partial<Record<SkillDimensionKey, string>>
  timeline: TimelineSeed[]
  suggestedId?: string
}

const DEFAULT_INDICATOR_NOTES: Record<SkillDimensionKey, string> = {
  problemSolving: 'Breaks unfamiliar problems into smaller, testable steps.',
  algorithmicEfficiency: 'Chooses data structures with time and space trade-offs in mind.',
  conceptMastery: 'Breadth and depth across core patterns.',
  codingIndependence: 'Solves with fewer hints before a first attempt.',
  languageProficiency: 'Comfort with the languages used in practice.',
}

const CONCEPT_ORDER = ['Arrays', 'Strings', 'Hashing', 'Searching', 'Recursion', 'Trees']

function buildSkillTree(mastery: Record<string, number>, suggestedId?: string): SkillNode[] {
  return SKILL_NODES.map((node) => {
    const value = mastery[node.id] ?? 0
    const prereqReady = node.prerequisites.every((id) => (mastery[id] ?? 0) >= 50)
    let state: SkillState = value >= 70 ? 'mastered' : value >= 35 ? (prereqReady ? 'learning' : 'available') : prereqReady ? 'available' : 'locked'
    if (suggestedId === node.id && value < 70) state = 'suggested-next'
    return { ...node, mastery: value, state }
  })
}

function buildMinutes(streak: number, base: number): number[] {
  return Array.from({ length: 14 }, (_, index) => {
    const daysAgo = 13 - index
    return daysAgo >= 1 && daysAgo <= streak ? base + ((index * 7) % 17) : 0
  })
}

function makeProfile(seed: ProfileSeed, author: CommunityAuthor): DeveloperProfile {
  const level = getLevelInfo(seed.xp)
  const activities = buildActivity(buildMinutes(seed.currentStreak, 22 + (seed.xp % 7)))

  return {
    handle: seed.handle,
    displayName: author.displayName,
    role: seed.role,
    bio: seed.bio,
    avatarTone: author.avatarTone,
    joinedLabel: seed.joinedLabel,
    level: level.level,
    levelTitle: level.title,
    xp: seed.xp,
    currentStreak: seed.currentStreak,
    bestStreak: seed.bestStreak,
    badges: seed.badges,
    languages: seed.languages.map((item) => ({
      ...item,
      label: LANGUAGES.find((lang) => lang.id === item.language)?.label ?? item.language,
    })),
    skillTree: buildSkillTree(seed.mastery, seed.suggestedId),
    skillIndicators: SKILL_INDICATORS.map((indicator) => ({
      ...indicator,
      score: seed.scores[indicator.key],
      trend: 'steady',
      note: seed.indicatorNotes?.[indicator.key] ?? DEFAULT_INDICATOR_NOTES[indicator.key],
    })),
    conceptMastery: CONCEPT_ORDER.map((concept, index) => ({
      concept,
      mastery: Math.round(
        index === 0
          ? (seed.mastery.arrays ?? 0)
          : index === 1
            ? (seed.mastery.strings ?? 0)
            : index === 2
              ? (seed.mastery.hashing ?? 0)
              : index === 3
                ? (seed.mastery.searching ?? 0)
                : index === 4
                  ? (seed.mastery.recursion ?? 0)
                  : (seed.mastery.trees ?? 0),
      ),
      fullMark: 100,
    })),
    growthTimeline: seed.timeline,
    activity: activities,
    circle: getCircleForXp(seed.xp),
    isDemo: true,
  }
}

/** Public developer profiles are demo data. The profile page labels this clearly. */
export const DEVELOPER_PROFILES: Record<string, DeveloperProfile> = {
  'maya-builds': makeProfile(
    {
      handle: 'maya-builds',
      role: 'Frontend engineer · learning in public',
      bio: 'I build interfaces by day and practise algorithms by night. Currently learning to trust recursion instead of tracing every call in my head.',
      joinedLabel: 'Practising since September 2026',
      xp: 2140,
      currentStreak: 11,
      bestStreak: 14,
      badges: ['first-problem', 'first-quest', 'array-explorer', 'consistency-champion'],
      languages: [
        { language: 'python', comfort: 68, note: 'Primary practice language for patterns.' },
        { language: 'cpp', comfort: 42, note: 'Growing comfort with STL containers.' },
        { language: 'java', comfort: 35, note: 'Used occasionally for interviews.' },
      ],
      mastery: {
        arrays: 88,
        strings: 82,
        hashing: 76,
        searching: 70,
        sorting: 68,
        recursion: 46,
        'two-pointers': 58,
        'sliding-window': 57,
        'linked-lists': 40,
        trees: 30,
        'bit-manipulation': 24,
        greedy: 30,
        stacks: 28,
        queues: 24,
        graphs: 12,
        'dynamic-programming': 8,
      },
      scores: { problemSolving: 76, algorithmicEfficiency: 64, conceptMastery: 71, codingIndependence: 74, languageProficiency: 70 },
      indicatorNotes: {
        codingIndependence: 'Finished a recursion problem this week without opening the solution.',
      },
      suggestedId: 'recursion',
      timeline: [
        { period: 'This week', headline: 'Recursion without hints', detail: 'Finished Trace the Call Stack after two earlier attempts, using one hint for the base case.', tag: 'Independence' },
        { period: '2 weeks ago', headline: 'Array Explorer unlocked', detail: 'Reached mastery in arrays and hashing after a run of frequency-count problems.', tag: 'Mastery' },
        { period: '3 weeks ago', headline: 'First seven-day rhythm', detail: 'Completed seven consecutive daily steps, including one short comeback quest.', tag: 'Consistency' },
        { period: 'September', headline: 'Started with foundations', detail: 'Mapped a starting point and chose one problem a day over marathon sessions.', tag: 'Beginning' },
      ],
    },
    { handle: 'maya-builds', displayName: 'Maya Reyes', role: '', avatarTone: 'mint', level: 6, xp: 2140, circle: 'Building rhythm' },
  ),
  'arjun-dev': makeProfile(
    {
      handle: 'arjun-dev',
      role: 'CS student · recursion enjoyer',
      bio: 'Third-year student preparing for internships. I learn best by explaining a solution badly, then fixing the explanation.',
      joinedLabel: 'Practising since August 2026',
      xp: 2050,
      currentStreak: 9,
      bestStreak: 12,
      badges: ['first-problem', 'first-quest', 'recursion-rookie', 'consistency-champion', 'independent-solver'],
      languages: [
        { language: 'cpp', comfort: 72, note: 'Primary language for contests and practice.' },
        { language: 'python', comfort: 64, note: 'Used for quick prototypes and reflections.' },
        { language: 'java', comfort: 50, note: 'Coursework and interview practice.' },
        { language: 'c', comfort: 38, note: 'Pointers and manual memory practice.' },
      ],
      mastery: {
        arrays: 80,
        strings: 66,
        hashing: 70,
        searching: 66,
        sorting: 74,
        recursion: 68,
        'two-pointers': 62,
        'sliding-window': 48,
        'linked-lists': 52,
        trees: 44,
        'bit-manipulation': 36,
        greedy: 40,
        stacks: 38,
        queues: 34,
        graphs: 24,
        'dynamic-programming': 30,
      },
      scores: { problemSolving: 72, algorithmicEfficiency: 65, conceptMastery: 69, codingIndependence: 69, languageProficiency: 72 },
      indicatorNotes: { algorithmicEfficiency: 'Comfortable comparing recursive and iterative costs.' },
      suggestedId: 'sliding-window',
      timeline: [
        { period: 'This week', headline: 'Base cases are getting clearer', detail: 'Solved two recursion problems with only one hint in total.', tag: 'Growth' },
        { period: 'Last week', headline: 'Shared a failed attempt', detail: 'Posted a reflection about Longest Unique Window that started a useful discussion.', tag: 'Community' },
        { period: 'Last month', headline: 'Recursion Rookie badge', detail: 'Reviewed recursion and wrote a plain-language summary of the call stack.', tag: 'Mastery' },
        { period: 'August', headline: 'First quest completed', detail: 'Finished a story quest and wrote the first reflection in the journal.', tag: 'Beginning' },
      ],
    },
    { handle: 'arjun-dev', displayName: 'Arjun Kapoor', role: '', avatarTone: 'indigo', level: 6, xp: 2050, circle: 'Building rhythm' },
  ),
  'lena-codes': makeProfile(
    {
      handle: 'lena-codes',
      role: 'Career switcher · Python',
      bio: 'Moving into backend development from operations. I ask a lot of “why” questions and write them down.',
      joinedLabel: 'Practising since October 2026',
      xp: 1780,
      currentStreak: 6,
      bestStreak: 8,
      badges: ['first-problem', 'first-quest', 'array-explorer'],
      languages: [
        { language: 'python', comfort: 76, note: 'Comfortable main language for practice.' },
        { language: 'cpp', comfort: 22, note: 'Just starting with syntax and vectors.' },
        { language: 'c', comfort: 8, note: 'Curious, not yet practising regularly.' },
      ],
      mastery: {
        arrays: 76,
        strings: 70,
        hashing: 65,
        searching: 58,
        sorting: 60,
        recursion: 38,
        'two-pointers': 46,
        'sliding-window': 40,
        'linked-lists': 22,
        trees: 14,
        'bit-manipulation': 10,
        greedy: 22,
        stacks: 18,
        queues: 16,
        graphs: 6,
        'dynamic-programming': 4,
      },
      scores: { problemSolving: 64, algorithmicEfficiency: 52, conceptMastery: 60, codingIndependence: 61, languageProficiency: 68 },
      indicatorNotes: { codingIndependence: 'Asking fewer “is this right?” questions before running an example by hand.' },
      suggestedId: 'recursion',
      timeline: [
        { period: 'This week', headline: 'Asked a good question', detail: 'Compared hash maps and sorting in the community feed and got six thoughtful replies.', tag: 'Community' },
        { period: '2 weeks ago', headline: 'Array Explorer unlocked', detail: 'Moved arrays and basic hashing from learning to mastered.', tag: 'Mastery' },
        { period: 'Last month', headline: 'First six-day rhythm', detail: 'Built a steady evening practice habit without losing weekends.', tag: 'Consistency' },
        { period: 'October', headline: 'Started from scratch', detail: 'Chose the foundations path and wrote a first reflection about feeling unsure.', tag: 'Beginning' },
      ],
    },
    { handle: 'lena-codes', displayName: 'Lena Chen', role: '', avatarTone: 'rose', level: 5, xp: 1780, circle: 'Building rhythm' },
  ),
  'theo-debugs': makeProfile(
    {
      handle: 'theo-debugs',
      role: 'Student · consistency over intensity',
      bio: 'Trying to practise a little every day instead of cramming before exams. Here for the habit as much as the algorithms.',
      joinedLabel: 'Practising since October 2026',
      xp: 1240,
      currentStreak: 4,
      bestStreak: 7,
      badges: ['first-problem', 'first-quest'],
      languages: [
        { language: 'python', comfort: 52, note: 'Main practice language.' },
        { language: 'cpp', comfort: 48, note: 'Learning through the C++ track.' },
        { language: 'java', comfort: 30, note: 'Used in university labs.' },
      ],
      mastery: {
        arrays: 64,
        strings: 58,
        hashing: 55,
        searching: 52,
        sorting: 50,
        recursion: 34,
        'two-pointers': 30,
        'sliding-window': 26,
        'linked-lists': 16,
        trees: 8,
        'bit-manipulation': 18,
        greedy: 12,
        stacks: 10,
        queues: 8,
        graphs: 2,
        'dynamic-programming': 2,
      },
      scores: { problemSolving: 57, algorithmicEfficiency: 48, conceptMastery: 52, codingIndependence: 55, languageProficiency: 56 },
      suggestedId: 'recursion',
      timeline: [
        { period: 'This week', headline: 'Back after a break', detail: 'Completed a short comeback quest and kept the streak gentle.', tag: 'Comeback' },
        { period: '3 weeks ago', headline: 'Best rhythm: 7 days', detail: 'Practised every day for a week, including two ten-minute days.', tag: 'Consistency' },
        { period: 'Last month', headline: 'First C++ solution', detail: 'Solved an array problem in C++ instead of switching back to Python.', tag: 'Language' },
        { period: 'October', headline: 'First quest completed', detail: 'Finished The Lighthouse Log and wrote a reflection about edge cases.', tag: 'Beginning' },
      ],
    },
    { handle: 'theo-debugs', displayName: 'Theo Martin', role: '', avatarTone: 'sky', level: 4, xp: 1240, circle: 'Building rhythm' },
  ),
  'sam-starts': makeProfile(
    {
      handle: 'sam-starts',
      role: 'First-step circle · three weeks in',
      bio: 'Just getting started. I finished my first week with two problems and four honest attempts, and I am counting that as a win.',
      joinedLabel: 'Joined November 2026',
      xp: 320,
      currentStreak: 3,
      bestStreak: 3,
      badges: ['first-problem', 'first-quest'],
      languages: [
        { language: 'python', comfort: 44, note: 'Learning by writing small functions.' },
        { language: 'c', comfort: 20, note: 'Following the foundations track slowly.' },
      ],
      mastery: {
        arrays: 42,
        strings: 36,
        hashing: 25,
        searching: 28,
        sorting: 22,
        recursion: 8,
        'two-pointers': 10,
        'sliding-window': 6,
        'bit-manipulation': 4,
        'linked-lists': 2,
        trees: 0,
        greedy: 0,
        stacks: 0,
        queues: 0,
        graphs: 0,
        'dynamic-programming': 0,
      },
      scores: { problemSolving: 46, algorithmicEfficiency: 30, conceptMastery: 34, codingIndependence: 48, languageProficiency: 38 },
      indicatorNotes: { codingIndependence: 'Keeps a first-attempt log, even when the attempt is short.' },
      suggestedId: 'arrays',
      timeline: [
        { period: 'This week', headline: 'First week done', detail: 'Showed up four times and wrote a reflection after every session.', tag: 'Consistency' },
        { period: 'Last week', headline: 'First quest completed', detail: 'Finished a short story quest with two hints and a clear reflection.', tag: 'Mastery' },
        { period: '3 weeks ago', headline: 'First problem attempted', detail: 'Opened Pair Sum, Three Ways and wrote pseudocode before any code.', tag: 'Beginning' },
      ],
    },
    { handle: 'sam-starts', displayName: 'Sam Okafor', role: '', avatarTone: 'amber', level: 2, xp: 320, circle: 'First steps' },
  ),
  'iris-first': makeProfile(
    {
      handle: 'iris-first',
      role: 'Learning after work, one step at a time',
      bio: 'Product analyst learning to code after hours. I like clear explanations and short daily sessions.',
      joinedLabel: 'Joined October 2026',
      xp: 410,
      currentStreak: 4,
      bestStreak: 5,
      badges: ['first-problem', 'first-quest'],
      languages: [
        { language: 'python', comfort: 46, note: 'Favourite language for practice.' },
        { language: 'java', comfort: 22, note: 'Exploring as a second language.' },
      ],
      mastery: {
        arrays: 46,
        strings: 40,
        hashing: 32,
        searching: 30,
        sorting: 24,
        recursion: 10,
        'two-pointers': 12,
        'sliding-window': 8,
        'bit-manipulation': 6,
        'linked-lists': 4,
        trees: 0,
        greedy: 4,
        stacks: 2,
        queues: 2,
        graphs: 0,
        'dynamic-programming': 0,
      },
      scores: { problemSolving: 48, algorithmicEfficiency: 32, conceptMastery: 36, codingIndependence: 52, languageProficiency: 40 },
      suggestedId: 'strings',
      timeline: [
        { period: 'This week', headline: 'Four days in a row', detail: 'A new personal best, helped by two ten-minute sessions.', tag: 'Consistency' },
        { period: 'Last week', headline: 'First reflection shared', detail: 'Wrote about an off-by-one error with string indices.', tag: 'Community' },
        { period: 'October', headline: 'Chose the foundations path', detail: 'Completed a first assessment and started with arrays.', tag: 'Beginning' },
      ],
    },
    { handle: 'iris-first', displayName: 'Iris Novak', role: '', avatarTone: 'rose', level: 2, xp: 410, circle: 'First steps' },
  ),
  'ben-codes': makeProfile(
    {
      handle: 'ben-codes',
      role: 'Student · first month',
      bio: 'First month of deliberate practice. Still finding my rhythm, one small problem at a time.',
      joinedLabel: 'Joined November 2026',
      xp: 240,
      currentStreak: 2,
      bestStreak: 3,
      badges: ['first-problem'],
      languages: [{ language: 'python', comfort: 36, note: 'Just started writing small functions.' }],
      mastery: {
        arrays: 32,
        strings: 26,
        hashing: 15,
        searching: 18,
        sorting: 12,
        recursion: 5,
        'two-pointers': 4,
        'sliding-window': 2,
        'bit-manipulation': 2,
        'linked-lists': 0,
        trees: 0,
        greedy: 0,
        stacks: 0,
        queues: 0,
        graphs: 0,
        'dynamic-programming': 0,
      },
      scores: { problemSolving: 38, algorithmicEfficiency: 24, conceptMastery: 28, codingIndependence: 44, languageProficiency: 32 },
      suggestedId: 'arrays',
      timeline: [
        { period: 'This week', headline: 'Two days in a row', detail: 'Completed a quest reflection without opening the reference solution.', tag: 'Consistency' },
        { period: 'Last week', headline: 'First problem attempted', detail: 'Wrote a plan before coding and asked for Hint 1 only.', tag: 'Beginning' },
      ],
    },
    { handle: 'ben-codes', displayName: 'Ben Carter', role: '', avatarTone: 'mint', level: 1, xp: 240, circle: 'First steps' },
  ),
  'noor-thinks': makeProfile(
    {
      handle: 'noor-thinks',
      role: 'Backend developer · C++',
      bio: 'Backend developer who likes clean interfaces and honest complexity analysis. I write base cases as sentences before I write them as code.',
      joinedLabel: 'Practising since June 2026',
      xp: 3720,
      currentStreak: 21,
      bestStreak: 24,
      badges: ['first-problem', 'first-quest', 'array-explorer', 'recursion-rookie', 'independent-solver', 'optimization-master', 'consistency-champion'],
      languages: [
        { language: 'cpp', comfort: 86, note: 'Primary language. Comfortable with the STL.' },
        { language: 'python', comfort: 74, note: 'Used for explanations and fast drafts.' },
        { language: 'java', comfort: 62, note: 'Comfortable with collections and generics.' },
        { language: 'c', comfort: 55, note: 'Pointer practice and manual memory.' },
      ],
      mastery: {
        arrays: 92,
        strings: 86,
        hashing: 88,
        searching: 84,
        sorting: 82,
        recursion: 78,
        'two-pointers': 82,
        'sliding-window': 78,
        'linked-lists': 72,
        trees: 68,
        'bit-manipulation': 60,
        greedy: 70,
        stacks: 76,
        queues: 74,
        graphs: 60,
        'dynamic-programming': 64,
      },
      scores: { problemSolving: 86, algorithmicEfficiency: 82, conceptMastery: 84, codingIndependence: 86, languageProficiency: 84 },
      indicatorNotes: { languageProficiency: 'C++ comfort is separate from algorithmic progress and keeps improving.' },
      suggestedId: 'trees',
      timeline: [
        { period: 'This week', headline: '21-day rhythm', detail: 'Longest stretch so far, built on a mix of full quests and ten-minute reviews.', tag: 'Consistency' },
        { period: 'Last week', headline: 'Reviewed three optimizations', detail: 'Marked the pair-sum and sliding-window comparisons as reviewed.', tag: 'Efficiency' },
        { period: 'Last month', headline: 'Shared a C++ recursion tip', detail: 'The community post became one of the most saved notes this month.', tag: 'Community' },
        { period: 'June', headline: 'Started with arrays and strings', detail: 'Mapped a starting point and committed to one focused problem a day.', tag: 'Beginning' },
      ],
    },
    { handle: 'noor-thinks', displayName: 'Noor Haddad', role: '', avatarTone: 'sky', level: 7, xp: 3720, circle: 'Deep practice' },
  ),
  'priya-patterns': makeProfile(
    {
      handle: 'priya-patterns',
      role: 'ML engineer · patterns nerd',
      bio: 'I collect patterns and trade-offs. Currently getting more comfortable with graphs after spending too long avoiding them.',
      joinedLabel: 'Practising since July 2026',
      xp: 2980,
      currentStreak: 12,
      bestStreak: 16,
      badges: ['first-problem', 'first-quest', 'array-explorer', 'recursion-rookie', 'independent-solver', 'optimization-master', 'consistency-champion'],
      languages: [
        { language: 'python', comfort: 88, note: 'Primary language for practice and work.' },
        { language: 'cpp', comfort: 58, note: 'Improving for performance-sensitive tasks.' },
        { language: 'java', comfort: 44, note: 'Occasional interview preparation.' },
        { language: 'c', comfort: 30, note: 'Still learning manual memory management.' },
      ],
      mastery: {
        arrays: 90,
        strings: 84,
        hashing: 82,
        searching: 80,
        sorting: 78,
        recursion: 74,
        'two-pointers': 74,
        'sliding-window': 76,
        'linked-lists': 60,
        trees: 62,
        'bit-manipulation': 64,
        greedy: 68,
        stacks: 68,
        queues: 64,
        graphs: 48,
        'dynamic-programming': 70,
      },
      scores: { problemSolving: 80, algorithmicEfficiency: 78, conceptMastery: 80, codingIndependence: 80, languageProficiency: 82 },
      indicatorNotes: { conceptMastery: 'Strong across patterns. Graphs are the current edge.' },
      suggestedId: 'graphs',
      timeline: [
        { period: 'This week', headline: 'Graphs, finally', detail: 'Finished a first graph traversal quest and drew the adjacency list by hand.', tag: 'Growth' },
        { period: '2 weeks ago', headline: 'Optimization Master', detail: 'Compared four approaches across two problems and wrote short trade-off notes.', tag: 'Efficiency' },
        { period: 'Last month', headline: 'Shared a memory map', detail: 'Posted a summary of last-seen maps that helped several beginners.', tag: 'Community' },
        { period: 'July', headline: 'First quest completed', detail: 'Started with arrays and committed to writing a reflection after each quest.', tag: 'Beginning' },
      ],
    },
    { handle: 'priya-patterns', displayName: 'Priya Sharma', role: '', avatarTone: 'mint', level: 6, xp: 2980, circle: 'Deep practice' },
  ),
  'marco-loops': makeProfile(
    {
      handle: 'marco-loops',
      role: 'Self-taught · loves a good trade-off',
      bio: 'Self-taught developer who came for the algorithms and stayed for the optimization comparisons. I practise mostly in C and C++.',
      joinedLabel: 'Practising since May 2026',
      xp: 3560,
      currentStreak: 8,
      bestStreak: 19,
      badges: ['first-problem', 'first-quest', 'array-explorer', 'independent-solver', 'optimization-master', 'consistency-champion'],
      languages: [
        { language: 'cpp', comfort: 80, note: 'Main practice language.' },
        { language: 'c', comfort: 74, note: 'Preferred for pointer and memory drills.' },
        { language: 'python', comfort: 62, note: 'Used for quick sketches.' },
        { language: 'java', comfort: 56, note: 'Comfortable with standard collections.' },
      ],
      mastery: {
        arrays: 88,
        strings: 78,
        hashing: 80,
        searching: 82,
        sorting: 86,
        recursion: 72,
        'two-pointers': 78,
        'sliding-window': 70,
        'linked-lists': 76,
        stacks: 74,
        queues: 70,
        trees: 64,
        'bit-manipulation': 70,
        greedy: 74,
        graphs: 56,
        'dynamic-programming': 60,
      },
      scores: { problemSolving: 84, algorithmicEfficiency: 80, conceptMastery: 78, codingIndependence: 77, languageProficiency: 80 },
      suggestedId: 'graphs',
      timeline: [
        { period: 'This week', headline: 'Back to graphs', detail: 'Revisited breadth-first search after a two-week gap.', tag: 'Growth' },
        { period: 'Last month', headline: '19-day best rhythm', detail: 'The longest streak so far, with at least one reflection every other day.', tag: 'Consistency' },
        { period: 'August', headline: 'Optimization Master', detail: 'Compared sorting and hashing approaches for duplicate detection.', tag: 'Efficiency' },
        { period: 'May', headline: 'First C++ quest', detail: 'Started with manual pointer drills and a daily story quest.', tag: 'Beginning' },
      ],
    },
    { handle: 'marco-loops', displayName: 'Marco Silva', role: '', avatarTone: 'amber', level: 7, xp: 3560, circle: 'Deep practice' },
  ),
}

export interface OwnProfileContext {
  username: string
  xp: number
  currentStreak: number
  bestStreak: number
  earnedBadgeIds: string[]
  completedQuestCount: number
  assessmentTrack?: string | null
}

export function buildOwnDeveloperProfile(context: OwnProfileContext): DeveloperProfile {
  const level = getLevelInfo(context.xp)
  const ownLanguages = [
    { language: 'python' as Language, label: 'Python', comfort: 74, note: 'Strongest practice language.' },
    { language: 'cpp' as Language, label: 'C++', comfort: 55, note: 'Growing comfort with STL containers.' },
    { language: 'java' as Language, label: 'Java', comfort: 42, note: 'Occasional practice and reading.' },
    { language: 'c' as Language, label: 'C', comfort: 28, note: 'Early pointer practice.' },
  ]

  return {
    handle: context.username,
    displayName: context.username,
    role: 'DevTrack practitioner · demo public profile',
    bio: 'Learning in public, one focused problem at a time. This public profile is built from your demo workspace data.',
    avatarTone: 'indigo',
    joinedLabel: 'Building a practice rhythm on DevTrack',
    level: level.level,
    levelTitle: level.title,
    xp: context.xp,
    currentStreak: context.currentStreak,
    bestStreak: context.bestStreak,
    badges: context.earnedBadgeIds,
    languages: ownLanguages,
    skillTree: SKILL_NODES.map((node) => ({ ...node })),
    skillIndicators: SKILL_INDICATORS.map((indicator) => ({ ...indicator })),
    conceptMastery: CONCEPT_MASTERY.map((point) => ({ ...point })),
    growthTimeline: [
      {
        period: 'Today',
        headline: 'Current starting point',
        detail: context.assessmentTrack
          ? `Assessment starting point: ${context.assessmentTrack} track. Kept private on this device.`
          : 'Starting assessment not taken yet. It is optional and stays private.',
        tag: 'Beginning',
      },
      {
        period: 'This week',
        headline: 'One focused step at a time',
        detail: 'Daily quests, reflections, and reviewed comparisons all add to this timeline.',
        tag: 'Consistency',
      },
      {
        period: 'Demo workspace',
        headline: 'Practice history is sample data',
        detail: 'Skill signals, charts, and badges use demo data until a progress API is connected.',
        tag: 'Demo',
      },
    ],
    activity: buildActivity(BASE_ACTIVITY_MINUTES),
    circle: getCircleForXp(context.xp),
    isDemo: true,
  }
}
