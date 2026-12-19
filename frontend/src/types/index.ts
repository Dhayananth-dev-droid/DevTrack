// Shared domain types for DevTrack. API types mirror the documented FastAPI contract.

export interface User {
  id: string
  username: string
  email: string
  created_at: string
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
}

export interface RegisterResponse {
  message: string
  user: User
}

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface ProfileResponse {
  message: string
  profile: User
}

export type BackendServiceState = 'checking' | 'online' | 'offline'

export interface BackendStatus {
  api: BackendServiceState
  database: BackendServiceState
  checkedAt: string | null
}

// ---------- Practice ----------

export type Difficulty = 'Easy' | 'Medium' | 'Hard'
export type Language = 'c' | 'cpp' | 'java' | 'python'

export interface LanguageOption {
  id: Language
  label: string
  monacoLanguage: string
  extension: string
}

export interface Hint {
  level: 1 | 2 | 3
  title: string
  body: string
}

export interface ProblemExample {
  input: string
  output: string
  explanation?: string
}

export interface ProblemTestCase {
  id: string
  label: string
  input: string
  expected: string
}

export interface ConceptNote {
  name: string
  note: string
}

export interface Problem {
  id: string
  slug: string
  title: string
  difficulty: Difficulty
  topics: string[]
  statement: string[]
  constraints: string[]
  examples: ProblemExample[]
  hints: Hint[]
  concepts: ConceptNote[]
  solutionApproach: string[]
  solutionCode: Partial<Record<Language, string>>
  starterCode: Record<Language, string>
  testCases: ProblemTestCase[]
  estimatedMinutes: number
}

export interface PracticeFilters {
  topic?: string
  difficulty?: Difficulty | 'All'
}

export interface SubmissionResult {
  status: 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error'
  passed: number
  total: number
  runtimeMs: number
  memoryMb: number
  message: string
}

// ---------- Skills & progress ----------

export type SkillState = 'locked' | 'available' | 'learning' | 'mastered' | 'suggested-next'

export interface SkillNode {
  id: string
  name: string
  description: string
  category: 'Foundations' | 'Core techniques' | 'Data structures' | 'Advanced'
  state: SkillState
  prerequisites: string[]
  x: number
  y: number
  mastery: number
  practiceSlug?: string
}

export type SkillDimensionKey =
  | 'problemSolving'
  | 'algorithmicEfficiency'
  | 'conceptMastery'
  | 'codingIndependence'
  | 'languageProficiency'

export interface SkillIndicator {
  key: SkillDimensionKey
  label: string
  score: number
  trend: 'up' | 'steady' | 'down'
  note: string
}

export type BadgeIcon =
  | 'flag'
  | 'compass'
  | 'layers'
  | 'repeat'
  | 'shield'
  | 'zap'
  | 'flame'
  | 'rotate-ccw'

export interface BadgeDefinition {
  id: string
  name: string
  description: string
  criteria: string
  icon: BadgeIcon
}

export interface LevelInfo {
  level: number
  title: string
  xp: number
  levelFloorXp: number
  nextLevelXp: number | null
  progressPercent: number
  xpToNext: number
}

export interface Achievement extends BadgeDefinition {
  earned: boolean
  earnedAt?: string
}

export type AssessmentTrack = 'Beginner' | 'Intermediate' | 'Advanced'

export interface AssessmentResult {
  track: AssessmentTrack
  score: number
  total: number
  completedAt: string
  startingLevel: string
}

export interface AssessmentQuestion {
  id: string
  prompt: string
  code?: string
  options: string[]
  correctIndex: number
  explanation: string
  skill: string
}

export interface ReflectionEntry {
  questId: string
  text: string
  updatedAt: string
}

export interface DemoState {
  xp: number
  completedQuestIds: string[]
  reflections: Record<string, string>
  dailyStepDate: string | null
  dailyStepCount: number
  currentStreak: number
  bestStreak: number
  lastActiveDate: string | null
  earnedBadgeIds: string[]
  optimizationReviewedIds: string[]
  revisionReviewedIds: string[]
  thinkTraceReflection: string
  assessment: AssessmentResult | null
}

// ---------- Quests ----------

export interface Quest {
  id: string
  title: string
  subtitle: string
  story: string[]
  objective: string
  difficulty: Difficulty
  estimatedMinutes: number
  xp: number
  reward: string
  reflectionPrompt: string
  topics: string[]
  problem: Problem
}

export interface QuestHistoryItem {
  id: string
  title: string
  theme: string
  difficulty: Difficulty
  completedAt: string
  xp: number
  reflection: string
  kind: 'completed' | 'comeback'
}

// ---------- Recommendations & dashboard ----------

export interface Recommendation {
  id: string
  title: string
  topic: string
  difficulty: Difficulty
  estimatedMinutes: number
  reason: string
  slug: string
  kind: 'core' | 'stretch' | 'review'
}

export interface ActivityDay {
  day: string
  date: string
  steps: number
  minutes: number
}

export interface SkillProgressionPoint {
  week: string
  problemSolving: number
  independence: number
  efficiency: number
}

export interface SolvedAttemptedPoint {
  week: string
  solved: number
  attempted: number
}

export interface ConceptMasteryPoint {
  concept: string
  mastery: number
  fullMark: 100
}

export interface DashboardData {
  skillIndicators: SkillIndicator[]
  recommendations: Recommendation[]
  skillProgression: SkillProgressionPoint[]
  solvedAttempted: SolvedAttemptedPoint[]
  conceptMastery: ConceptMasteryPoint[]
  consistency: ActivityDay[]
  activity: {
    problemsAttempted: number
    problemsSolved: number
    questsCompleted: number
    minutesThisWeek: number
    reflectionStreak: number
  }
}

// ---------- ThinkTrace ----------

export interface CodeVersion {
  id: string
  label: string
  timestamp: string
  language: Language
  code: string
  note: string
  changeSummary: string
}

export interface TraceEvent {
  id: string
  timestamp: string
  timeLabel: string
  kind: 'start' | 'hint' | 'error' | 'run' | 'revision' | 'submit' | 'reflection'
  title: string
  detail: string
  versionId: string
  hintLevel?: 1 | 2 | 3
}

export interface TraceError {
  id: string
  timestamp: string
  type: 'Compile error' | 'Runtime error' | 'Wrong answer'
  title: string
  detail: string
  resolution: string
  versionId: string
}

export interface AttemptSnapshot {
  id: string
  label: string
  testsPassed: number
  testsTotal: number
  estimatedComplexity: string
  independence: string
  hintsUsed: number
  summary: string
}

export interface ThinkTraceSession {
  id: string
  problemTitle: string
  problemSlug: string
  startedAt: string
  language: Language
  versions: CodeVersion[]
  events: TraceEvent[]
  errors: TraceError[]
  attempts: AttemptSnapshot[]
  reflectionPrompts: string[]
}

// ---------- Optimization Arena ----------

export interface Approach {
  id: string
  name: string
  tag: 'Baseline' | 'Improved' | 'Optimal'
  timeComplexity: string
  timeExplanation: string
  spaceComplexity: string
  spaceExplanation: string
  whenToUse: string
  tradeoffs: string
  language: Language
  code: string
  illustrativeOperations: number
  passedTests: string
  summary: string
}

export interface OptimizationCase {
  id: string
  title: string
  problemSlug: string
  prompt: string
  inputScaleLabel: string
  inputScaleValue: number
  bottleneck: string
  baseline: Approach
  optimized: Approach
  keyInsight: string
  benchmarkNote: string
}

// ---------- Algorithm Memory ----------

export interface MemoryConcept {
  id: string
  name: string
  summary: string
  keyIdea: string
  commonTrap: string
  lastReviewed: string
  nextReview: string
  intervalLabel: string
  status: 'due' | 'upcoming' | 'settled'
  strength: number
  linkedProblemSlug?: string
}

export interface RevisionChallenge {
  id: string
  conceptId: string
  conceptName: string
  question: string
  code?: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface RevisitQuestion {
  title: string
  slug: string
  topic: string
  reason: string
  lastAttempt: string
}

export interface WeakTopic {
  topic: string
  mastery: number
  signal: string
}

// ---------- Community & leaderboard ----------

export interface CommunityAuthor {
  handle: string
  displayName: string
  role: string
  avatarTone: 'indigo' | 'mint' | 'amber' | 'rose' | 'sky'
  level: number
  xp: number
  circle: string
}

export interface CommunityComment {
  id: string
  authorHandle: string
  body: string
  createdAt: string
}

export interface CommunityPost {
  id: string
  authorHandle: string
  createdAt: string
  kind: 'reflection' | 'achievement' | 'question' | 'milestone'
  body: string
  achievement?: string
  topic?: string
  likes: number
  likedByMe: boolean
  comments: CommunityComment[]
}

export interface DeveloperProfile {
  handle: string
  displayName: string
  role: string
  bio: string
  avatarTone: CommunityAuthor['avatarTone']
  joinedLabel: string
  level: number
  levelTitle: string
  xp: number
  currentStreak: number
  bestStreak: number
  badges: string[]
  languages: { language: Language; label: string; comfort: number; note: string }[]
  skillTree: SkillNode[]
  skillIndicators: SkillIndicator[]
  conceptMastery: ConceptMasteryPoint[]
  growthTimeline: { period: string; headline: string; detail: string; tag: string }[]
  activity: ActivityDay[]
  circle: string
  isDemo: boolean
}

export interface CommunityPulse {
  weeklyReflections: number
  achievementsShared: number
  questionsAnswered: number
  activePractitioners: number
}

export interface CommunityData {
  authors: Record<string, CommunityAuthor>
  posts: CommunityPost[]
  pulse: CommunityPulse
  weeklyPrompt: { title: string; body: string; topic: string }
}

export type LeaderboardMetricKey = 'xp' | 'quests' | 'consistency' | 'growth' | 'independence'

export interface LeaderboardMetric {
  key: LeaderboardMetricKey
  label: string
  description: string
  unit: string
}

export interface LeaderboardEntry {
  handle: string
  displayName: string
  avatarTone: CommunityAuthor['avatarTone']
  circle: string
  level: number
  metrics: Record<LeaderboardMetricKey, number>
  isYou?: boolean
}

// ---------- Analytics ----------

export interface AnalyticsConceptRow {
  concept: string
  mastery: number
  attempted: number
  solved: number
  status: 'strong' | 'developing' | 'weak'
}

export interface AnalyticsData {
  attempted: number
  solved: number
  questsCompleted: number
  activeDays: number
  minutesPracticed: number
  independence: {
    hintsPerProblem: number
    soloSolves: number
    problemsWithHints: number
    reflectionsWritten: number
    trend: { week: string; soloSolves: number; hintsPerProblem: number }[]
  }
  efficiency: {
    comparisonsCompleted: number
    comparisonsSuggested: number
    complexityComfort: { label: string; value: number }[]
    note: string
  }
  languageUsage: { language: Language; label: string; share: number; note: string }[]
  concepts: AnalyticsConceptRow[]
  consistency: { day: string; date: string; minutes: number; active: boolean }[]
  growth: {
    skillProgression: SkillProgressionPoint[]
    conceptGrowth: { concept: string; before: number; now: number }[]
    timeline: { week: string; solved: number; attempted: number; independence: number }[]
  }
  strengths: { title: string; evidence: string }[]
  focusAreas: { title: string; evidence: string }[]
  suggestions: { title: string; detail: string; linkedLabel: string; linkedTo: string }[]
}
