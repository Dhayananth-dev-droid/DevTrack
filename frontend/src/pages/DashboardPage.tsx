import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Gauge,
  Languages,
  Minus,
  Puzzle,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingDown,
  TrendingUp,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { progressService } from '../api/progress'
import { questService } from '../api/quests'
import { BadgeMedal } from '../components/BadgeMedal'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { ErrorState, LoadingState } from '../components/States'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { DashboardData, Quest, SkillDimensionKey, SkillIndicator } from '../types'
import {
  CHART_COLORS,
  chartLegendStyle,
  chartTooltipItemStyle,
  chartTooltipLabelStyle,
  chartTooltipStyle,
  formatChartDay,
  formatChartDayLong,
} from '../utils/chartTheme'
import { cn } from '../utils/cn'
import { formatDate } from '../utils/date'

const INDICATOR_ICONS: Record<SkillDimensionKey, LucideIcon> = {
  problemSolving: Puzzle,
  algorithmicEfficiency: Gauge,
  conceptMastery: BookOpenCheck,
  codingIndependence: ShieldCheck,
  languageProficiency: Languages,
}

const INDICATOR_TONES: Record<SkillDimensionKey, 'accent' | 'amber' | 'sky' | 'mint' | 'rose'> = {
  problemSolving: 'accent',
  algorithmicEfficiency: 'amber',
  conceptMastery: 'sky',
  codingIndependence: 'mint',
  languageProficiency: 'rose',
}

const TREND_META = {
  up: { icon: TrendingUp, label: 'Up', classes: 'text-mint-soft' },
  steady: { icon: Minus, label: 'Steady', classes: 'text-gray-500' },
  down: { icon: TrendingDown, label: 'Down', classes: 'text-amber-soft' },
} as const

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">{title}</h2>
        {description ? <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-400">{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

function ChartCard({
  title,
  description,
  ariaLabel,
  className,
  children,
}: {
  title: string
  description: string
  ariaLabel: string
  className?: string
  children: ReactNode
}) {
  return (
    <article className={cn('surface-card min-w-0 p-5 sm:p-6', className)}>
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
      </div>
      <div role="img" aria-label={ariaLabel} className="h-[250px] w-full sm:h-[260px]">
        {children}
      </div>
    </article>
  )
}

function IndicatorCard({ indicator }: { indicator: SkillIndicator }) {
  const Icon = INDICATOR_ICONS[indicator.key]
  const trend = TREND_META[indicator.trend]
  const TrendIcon = trend.icon

  return (
    <article className="surface-card flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-accent-soft">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className={cn('inline-flex items-center gap-1 text-[11px] font-medium', trend.classes)}>
          <TrendIcon className="h-3 w-3" aria-hidden="true" />
          {trend.label}
        </span>
      </div>
      <p className="mt-4 text-[13px] font-medium text-gray-300">{indicator.label}</p>
      <p className="mt-1 font-display text-[1.7rem] font-bold leading-none tracking-tight text-white">
        {indicator.score}
        <span className="ml-1 text-xs font-medium tracking-normal text-gray-500">/ 100</span>
      </p>
      <ProgressBar value={indicator.score} tone={INDICATOR_TONES[indicator.key]} className="mt-3.5" label={`${indicator.label} signal`} />
      <p className="mt-3 text-xs leading-relaxed text-gray-500">{indicator.note}</p>
    </article>
  )
}

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { user } = useAuth()
  const { state, level, earnedAchievements, completedToday, todayStepCount } = useDemo()
  const [data, setData] = useState<DashboardData | null>(null)
  const [quest, setQuest] = useState<Quest | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [dashboard, todayQuest] = await Promise.all([progressService.getDashboardData(), questService.getTodayQuest()])
      setData(dashboard)
      setQuest(todayQuest)
    } catch {
      setError('The demo dashboard could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const username = user?.username ?? 'there'
  const displayName = username.charAt(0).toUpperCase() + username.slice(1)

  const pageHeader = (
    <PageHeader
      eyebrow="Your workspace"
      title={`Welcome back, ${username}.`}
      description="One focused step is enough for today. Here is what is ready for you, how your separate skills are moving, and where to go next."
      badges={<DemoBadge />}
      actions={
        <>
          <Link to="/practice" className="btn-secondary">
            Open Practice Arena
          </Link>
          <Link to="/daily-quest" className="btn-primary">
            <Compass className="h-4 w-4" aria-hidden="true" />
            {completedToday ? 'Review today’s quest' : 'Start today’s quest'}
          </Link>
        </>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {pageHeader}
        <div className="grid gap-5 xl:grid-cols-12">
          <LoadingState label="Preparing today’s quest…" className="xl:col-span-8" />
          <LoadingState label="Checking your level and rhythm…" className="xl:col-span-4" />
        </div>
        <LoadingState label="Gathering your separate skill signals…" />
      </div>
    )
  }

  if (error || !data || !quest) {
    return (
      <div className="space-y-6">
        {pageHeader}
        <ErrorState
          title="Dashboard data did not load"
          message={error ?? 'Something went wrong while loading the demo workspace.'}
          onRetry={() => void loadDashboard()}
        />
      </div>
    )
  }

  const featured = data.recommendations[0]
  const otherPicks = data.recommendations.slice(1)
  const questsCompleted = data.activity.questsCompleted + state.completedQuestIds.length
  const assessmentTrack = state.assessment?.startingLevel ?? null
  const recentAchievements = earnedAchievements.slice(0, 3)

  const activityStats = [
    { label: 'Problems attempted', value: data.activity.problemsAttempted, hint: 'Demo practice history' },
    { label: 'Problems solved', value: data.activity.problemsSolved, hint: 'Solved, not ranked' },
    { label: 'Quests completed', value: questsCompleted, hint: 'Includes reflections' },
    { label: 'Minutes this week', value: data.activity.minutesThisWeek, hint: 'Focused practice' },
    { label: 'Badges earned', value: earnedAchievements.length, hint: 'Quality and consistency' },
    { label: 'Best rhythm', value: `${state.bestStreak}d`, hint: 'Your longest gentle streak' },
  ]

  return (
    <div className="space-y-8">
      {pageHeader}

      {/* Daily quest + level */}
      <section className="grid gap-5 xl:grid-cols-12" aria-label="Today at a glance">
        <article className="surface-card relative overflow-hidden p-5 sm:p-6 xl:col-span-8">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/[0.14] blur-3xl" aria-hidden="true" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-soft">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Today’s daily quest
              </span>
              {completedToday ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Completed today
                </span>
              ) : (
                <span className="chip">
                  <Flame className="h-3 w-3 text-amber" aria-hidden="true" />
                  {state.currentStreak}-day rhythm
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
              <span className="font-medium text-amber-soft">{quest.difficulty}</span>
              <span className="inline-flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                {quest.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                +{quest.xp} XP
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpenCheck className="h-3.5 w-3.5 text-mint" aria-hidden="true" />
                Reflection included
              </span>
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">{quest.title}</h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-gray-400">{quest.story[0]}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link to="/daily-quest" className={completedToday ? 'btn-secondary' : 'btn-primary'}>
                {completedToday ? 'Review your reflection' : 'Start Quest'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="text-xs leading-relaxed text-gray-500">
                {completedToday
                  ? `${todayStepCount} practice ${todayStepCount === 1 ? 'action' : 'actions'} logged today. Rest is part of the rhythm.`
                  : 'One problem, about 25 minutes. The story is tied to the problem, not wrapped around it.'}
              </p>
            </div>
          </div>
        </article>

        <aside className="surface-card flex flex-col p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">Your level</p>
              <p className="mt-2 font-display text-[2rem] font-bold leading-none tracking-tight text-white">
                Level {level.level}
              </p>
              <p className="mt-1.5 text-sm font-medium text-accent-soft">{level.title}</p>
            </div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 font-display text-lg font-bold text-accent-soft">
              {level.level}
            </span>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-gray-300">{state.xp.toLocaleString()} XP</span>
              <span className="text-gray-500">
                {level.nextLevelXp ? `${level.xpToNext.toLocaleString()} XP to Level ${level.level + 1}` : 'Top level reached'}
              </span>
            </div>
            <ProgressBar value={level.progressPercent} tone="accent" size="md" label="Progress to next level" />
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Daily</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{completedToday ? 'Done' : '0 of 1'}</dd>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Rhythm</dt>
              <dd className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-white">
                <Flame className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                {state.currentStreak}d
              </dd>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Best</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{state.bestStreak}d</dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-white/[0.06] pt-4">
            {assessmentTrack ? (
              <p className="flex items-start gap-2 text-xs leading-relaxed text-gray-400">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint" aria-hidden="true" />
                <span>
                  Starting point: <span className="font-medium text-gray-200">{assessmentTrack}</span>. Your assessment score stays
                  private on this device.
                </span>
              </p>
            ) : (
              <Link to="/assessment" className="group inline-flex items-center gap-2 text-xs font-medium text-accent-soft transition hover:text-white">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Take your short starting assessment
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </aside>
      </section>

      {/* Five separate signals */}
      <section aria-labelledby="signals-heading">
        <SectionHeading
          title="Five separate signals. No single score."
          description="Each dimension moves on its own. A strong problem-solving signal does not hide a concept that is still forming, and none of these is a public ranking."
          action={
            <Link to="/analytics" className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-soft transition hover:text-white">
              See the full picture
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {data.skillIndicators.map((indicator) => (
            <IndicatorCard key={indicator.key} indicator={indicator} />
          ))}
        </div>
      </section>

      {/* Recommendation + other picks */}
      <section className="grid gap-5 xl:grid-cols-12" aria-labelledby="recommendation-heading">
        <article className="surface-card relative overflow-hidden p-5 sm:p-6 xl:col-span-7">
          <div className="absolute -right-16 top-0 h-56 w-56 rounded-full bg-accent/[0.16] blur-3xl" aria-hidden="true" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="eyebrow">Today’s recommendation</span>
              <span className="chip">
                <Sparkles className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                Rule-based and explainable
              </span>
            </div>
            <h2 id="recommendation-heading" className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
              {featured.title}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
              <span className="chip">{featured.topic}</span>
              <span className="font-medium text-amber-soft">{featured.difficulty}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {featured.estimatedMinutes} min
              </span>
            </div>

            <div className="mt-5 rounded-xl border border-accent/20 bg-accent/[0.06] p-4">
              <p className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-200">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-white">Why this one: </span>
                  {featured.reason}
                </span>
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link to={`/practice?problem=${featured.slug}`} className="btn-primary">
                Open in Practice Arena
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="text-xs leading-relaxed text-gray-500">Unrelated topics stay open. Nothing is locked without a prerequisite reason.</p>
            </div>
          </div>
        </article>

        <aside className="surface-card p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-white">Also lined up for you</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">{otherPicks.length} picks</span>
          </div>
          <div className="mt-4 space-y-3">
            {otherPicks.map((pick) => (
              <Link
                key={pick.id}
                to={`/practice?problem=${pick.slug}`}
                className="group block rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 transition hover:border-accent/30 hover:bg-ink-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                      <span className="text-accent-soft">{pick.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-soft">{pick.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pick.estimatedMinutes} min</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-semibold text-white transition group-hover:text-accent-soft">{pick.title}</h3>
                  </div>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-gray-600 transition group-hover:translate-x-0.5 group-hover:text-accent-soft" aria-hidden="true" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-400">{pick.reason}</p>
              </Link>
            ))}
          </div>
        </aside>
      </section>

      {/* Charts */}
      <section aria-labelledby="charts-heading">
        <SectionHeading
          title="Your practice, in context"
          description="Four views of the same demo history. They are meant to be read one at a time, not averaged into a single number."
        />
        <div className="grid gap-5 xl:grid-cols-12">
          <ChartCard
            title="Skill progression"
            description="Three separate signals over six weeks. Each line keeps its own meaning."
            ariaLabel="Line chart of problem-solving, coding independence, and algorithmic efficiency signals rising over six weeks."
            className="xl:col-span-7"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.skillProgression} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="week" tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} width={46} />
                <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} itemStyle={chartTooltipItemStyle} cursor={{ stroke: 'rgba(255,255,255,0.12)' }} />
                <Legend wrapperStyle={chartLegendStyle} iconType="circle" iconSize={8} />
                <Line type="monotone" dataKey="problemSolving" name="Problem-solving" stroke={CHART_COLORS.accent} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="independence" name="Coding independence" stroke={CHART_COLORS.mint} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="efficiency" name="Algorithmic efficiency" stroke={CHART_COLORS.amber} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Solved vs attempted"
            description="Weekly problems attempted and solved. Attempts count even when a problem is still in progress."
            ariaLabel="Grouped bar chart comparing attempted and solved problems for six weeks."
            className="xl:col-span-5"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.solvedAttempted} margin={{ top: 6, right: 8, left: -22, bottom: 0 }} barGap={2}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="week" tick={{ fill: CHART_COLORS.tick, fontSize: 10.5 }} axisLine={false} tickLine={false} tickMargin={10} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} itemStyle={chartTooltipItemStyle} cursor={{ fill: 'rgba(255,255,255,0.035)' }} />
                <Legend wrapperStyle={chartLegendStyle} iconType="circle" iconSize={8} />
                <Bar dataKey="attempted" name="Attempted" fill={CHART_COLORS.slate} radius={[4, 4, 0, 0]} maxBarSize={12} />
                <Bar dataKey="solved" name="Solved" fill={CHART_COLORS.mint} radius={[4, 4, 0, 0]} maxBarSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Concept mastery"
            description="Six concepts, rated separately on how well you can explain and use them."
            ariaLabel="Radar chart of concept mastery: arrays 82, strings 74, hashing 68, searching 62, recursion 41, trees 22."
            className="xl:col-span-5"
          >
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data.conceptMastery} outerRadius="68%">
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="concept" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Concept mastery" dataKey="mastery" stroke={CHART_COLORS.accent} strokeWidth={2} fill={CHART_COLORS.accentStrong} fillOpacity={0.32} />
                <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} itemStyle={chartTooltipItemStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Consistency"
            description="Focused minutes over the last 14 days. Breaks are part of the picture, not a failure."
            ariaLabel="Area chart of focused practice minutes over the last 14 days, with a four-day active rhythm before today."
            className="xl:col-span-7"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.consistency} margin={{ top: 6, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="minutesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART_COLORS.mint} stopOpacity={0.34} />
                    <stop offset="100%" stopColor={CHART_COLORS.mint} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatChartDay}
                  tick={{ fill: CHART_COLORS.tick, fontSize: 10.5 }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  minTickGap={26}
                />
                <YAxis tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} width={44} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  labelStyle={chartTooltipLabelStyle}
                  itemStyle={chartTooltipItemStyle}
                  labelFormatter={(label) => formatChartDayLong(String(label))}
                  cursor={{ stroke: 'rgba(255,255,255,0.12)' }}
                />
                <Area type="monotone" dataKey="minutes" name="Minutes" unit=" min" stroke={CHART_COLORS.mint} strokeWidth={2.2} fill="url(#minutesFill)" dot={false} activeDot={{ r: 4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Activity + achievements */}
      <section className="grid gap-5 lg:grid-cols-2" aria-label="Activity overview and recent achievements">
        <article className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-white">Activity overview</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">Demo history</span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {activityStats.map((item) => (
              <div key={item.label} className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-4">
                <dt className="text-xs text-gray-500">{item.label}</dt>
                <dd className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">{item.value}</dd>
                <p className="mt-1 text-[11px] leading-snug text-gray-600">{item.hint}</p>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            {displayName}, your reflection habit matters as much as your solve count. One honest note after a hard problem is a real result.
          </p>
        </article>

        <article className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-white">Recent achievements</h2>
            <Link to="/profile#badges" className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-soft transition hover:text-white">
              Badge cabinet
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {recentAchievements.length > 0 ? (
            <div className="mt-4 space-y-3">
              {recentAchievements.map((badge) => (
                <div key={badge.id} className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
                  <BadgeMedal icon={badge.icon} earned size="sm" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <p className="text-sm font-semibold text-white">{badge.name}</p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-mint-soft">Earned {formatDate(badge.earnedAt)}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-gray-400">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-white/[0.06] bg-ink-900/50 p-4 text-sm leading-relaxed text-gray-400">
              Your first badge is waiting. Complete a quest reflection or a short review to begin your cabinet.
            </p>
          )}
        </article>
      </section>
    </div>
  )
}
