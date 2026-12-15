import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  Gauge,
  Info,
  Languages,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { analyticsService } from '../api/analytics'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { ErrorState, LoadingState } from '../components/States'
import { useDemo } from '../context/DemoContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { AnalyticsConceptRow, AnalyticsData, Language } from '../types'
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

const LANGUAGE_COLORS: Record<Language, string> = {
  python: CHART_COLORS.accent,
  cpp: CHART_COLORS.mint,
  java: CHART_COLORS.amber,
  c: CHART_COLORS.sky,
}

const STATUS_META: Record<AnalyticsConceptRow['status'], { label: string; classes: string; tone: 'mint' | 'amber' | 'coral' }> = {
  strong: { label: 'Strong', classes: 'border-mint/25 bg-mint/10 text-mint-soft', tone: 'mint' },
  developing: { label: 'Developing', classes: 'border-amber/25 bg-amber/10 text-amber-soft', tone: 'amber' },
  weak: { label: 'Needs attention', classes: 'border-coral/25 bg-coral/10 text-coral-soft', tone: 'coral' },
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
      <div role="img" aria-label={ariaLabel} className="h-[240px] w-full">
        {children}
      </div>
    </article>
  )
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">{title}</h2>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-gray-400">{description}</p>
    </div>
  )
}

export function AnalyticsPage() {
  useDocumentTitle('Learning analytics')
  const { state } = useDemo()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setData(await analyticsService.getAnalytics())
    } catch {
      setError('The demo analytics could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics])

  const header = (
    <PageHeader
      eyebrow="Learning analytics"
      title="Progress you can explain."
      description="Separate views of effort, growth, independence, efficiency, language use, and consistency. No combined score and no invented accuracy percentages."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
      actions={
        <Link to="/memory" className="btn-secondary">
          Open revision queue
        </Link>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <LoadingState key={item} label="Loading a metric…" className="min-h-[120px]" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-12">
          <LoadingState label="Charting growth…" className="min-h-[360px] xl:col-span-7" />
          <LoadingState label="Counting language practice…" className="min-h-[360px] xl:col-span-5" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="Analytics did not load" message={error ?? 'No demo analytics are available.'} onRetry={() => void loadAnalytics()} />
      </div>
    )
  }

  const questsCompleted = data.questsCompleted + state.completedQuestIds.length
  const totalMinutes = data.consistency.reduce((total, day) => total + day.minutes, 0)
  const metricCards = [
    { label: 'Problems attempted', value: data.attempted, hint: 'Across the demo practice history', icon: Target },
    { label: 'Problems solved', value: data.solved, hint: 'Solved, not ranked', icon: CheckCircle2 },
    { label: 'Quests completed', value: questsCompleted, hint: 'Each quest includes a reflection', icon: Compass },
    {
      label: 'Active days',
      value: `${data.activeDays} / ${data.consistency.length}`,
      hint: 'Days with at least one practice step',
      icon: CalendarDays,
    },
  ]

  return (
    <div className="space-y-8">
      {header}

      {/* Top metrics */}
      <section aria-label="Headline practice metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((metric) => (
            <article key={metric.label} className="surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-gray-400">{metric.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold tracking-tight text-white">{metric.value}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">{metric.hint}</p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-accent-soft">
                  <metric.icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-ink-750/50 px-4 py-3.5 sm:px-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-gray-400 sm:text-sm">
            <span className="font-medium text-gray-200">Why no accuracy percentage? </span>
            No code has been executed yet, so there is no honest test accuracy to show. Judge0 CE will supply real results later. Until
            then, every number here is clearly labeled demo data.
          </p>
        </div>
      </section>

      {/* Growth + language usage */}
      <section aria-label="Growth and language usage">
        <div className="grid gap-5 xl:grid-cols-12">
          <ChartCard
            title="Growth across separate signals"
            description="Problem-solving, coding independence, and algorithmic efficiency over six weeks. Each line keeps its own meaning."
            ariaLabel="Line chart of problem-solving, coding independence, and algorithmic efficiency rising over six weeks."
            className="xl:col-span-7"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.growth.skillProgression} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="week" tick={{ fill: CHART_COLORS.tick, fontSize: 10.5 }} axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} width={46} />
                <Tooltip contentStyle={chartTooltipStyle} labelStyle={chartTooltipLabelStyle} itemStyle={chartTooltipItemStyle} cursor={{ stroke: 'rgba(255,255,255,0.12)' }} />
                <Legend wrapperStyle={chartLegendStyle} iconType="circle" iconSize={8} />
                <Line type="monotone" dataKey="problemSolving" name="Problem-solving" stroke={CHART_COLORS.accent} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="independence" name="Coding independence" stroke={CHART_COLORS.mint} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="efficiency" name="Algorithmic efficiency" stroke={CHART_COLORS.amber} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <article className="surface-card min-w-0 p-5 sm:p-6 xl:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Languages className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Language usage
              </h3>
              <span className="chip">Demo practice time</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Share of logged practice time by language. Comfort with a language is shown separately from algorithmic skill.
            </p>

            <div
              role="img"
              aria-label="Donut chart of demo practice time by language: Python 48 percent, C++ 27 percent, Java 16 percent, C 9 percent."
              className="relative mx-auto mt-2 h-[200px] w-full max-w-[320px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.languageUsage}
                    dataKey="share"
                    nameKey="label"
                    innerRadius={54}
                    outerRadius={82}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {data.languageUsage.map((entry) => (
                      <Cell key={entry.language} fill={LANGUAGE_COLORS[entry.language]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} itemStyle={chartTooltipItemStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
                <span className="font-display text-xl font-bold text-white">{data.languageUsage.length}</span>
                <span className="text-[10px] text-gray-500">languages</span>
              </div>
            </div>

            <ul className="mt-3 grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
              {data.languageUsage.map((entry) => (
                <li key={entry.language}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-xs font-medium text-gray-200">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: LANGUAGE_COLORS[entry.language] }} aria-hidden="true" />
                      {entry.label}
                    </span>
                    <span className="font-mono text-xs text-gray-400">{entry.share}%</span>
                  </div>
                  <p className="mt-0.5 pl-4 text-[10.5px] leading-snug text-gray-600">{entry.note}</p>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Concept mastery + consistency */}
      <section aria-label="Concept mastery and consistency">
        <div className="grid items-start gap-5 xl:grid-cols-12">
          <article className="surface-card min-w-0 p-5 sm:p-6 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-white">Concept mastery</h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">Demo · concepts can overlap</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Mastery reflects your notes, reflections, and review history. One problem can practise several concepts, so practice counts
              are not expected to add up to your problem total.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.08em] text-gray-500">
                    <th className="py-2.5 pr-4 font-medium">Concept</th>
                    <th className="px-4 py-2.5 font-medium">Mastery</th>
                    <th className="px-4 py-2.5 text-right font-medium">Practiced</th>
                    <th className="px-4 py-2.5 text-right font-medium">Solved</th>
                    <th className="py-2.5 pl-4 text-right font-medium">Signal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {data.concepts.map((row) => {
                    const meta = STATUS_META[row.status]
                    return (
                      <tr key={row.concept}>
                        <td className="py-3.5 pr-4 font-medium text-gray-200">{row.concept}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <ProgressBar value={row.mastery} tone={meta.tone} className="min-w-[80px] flex-1" label={`${row.concept} mastery`} />
                            <span className="w-8 shrink-0 text-right font-mono text-xs text-gray-400">{row.mastery}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-gray-300">{row.attempted}</td>
                        <td className="px-4 py-3.5 text-right font-mono text-xs text-gray-300">{row.solved}</td>
                        <td className="py-3.5 pl-4 text-right">
                          <span className={cn('inline-flex rounded-full border px-2.5 py-1 text-[11px] font-medium', meta.classes)}>{meta.label}</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </article>

          <ChartCard
            title="Consistency"
            description={`Focused practice minutes over the last 14 days. ${data.activeDays} active days and ${totalMinutes} focused minutes in this demo window.`}
            ariaLabel="Area chart of focused practice minutes over the last 14 days, showing a four-day active run before today."
            className="xl:col-span-5"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.consistency} margin={{ top: 6, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsMinutesFill" x1="0" y1="0" x2="0" y2="1">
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
                <Area
                  type="monotone"
                  dataKey="minutes"
                  name="Minutes"
                  unit=" min"
                  stroke={CHART_COLORS.mint}
                  strokeWidth={2.2}
                  fill="url(#analyticsMinutesFill)"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Independence + efficiency */}
      <section aria-label="Independence and efficiency">
        <SectionHeading
          title="How you work"
          description="Independence and efficiency are separate signals. They describe your process, not your worth or your rank."
        />
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <article className="surface-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-mint-soft" aria-hidden="true" />
              Coding independence
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Solo solves are problems finished without opening a hint. Hints are a normal tool, not a failure.
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'Solo solves', value: data.independence.soloSolves },
                { label: 'Used a hint', value: data.independence.problemsWithHints },
                { label: 'Reflections', value: data.independence.reflectionsWritten },
                { label: 'Hints / problem', value: data.independence.hintsPerProblem.toFixed(1) },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
                  <dt className="text-[10px] uppercase leading-snug tracking-[0.06em] text-gray-500">{item.label}</dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold text-white">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-gray-400">Solo solves per week</span>
                <span className="text-gray-600">Demo history</span>
              </div>
              <div className="mt-2.5 flex items-end gap-2" aria-hidden="true">
                {data.independence.trend.map((point) => (
                  <div key={point.week} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-16 w-full items-end justify-center">
                      <div
                        className="w-5 rounded-t-md bg-mint/70"
                        style={{ height: `${Math.max(8, (point.soloSolves / Math.max(...data.independence.trend.map((item) => item.soloSolves), 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-gray-600">
                      {point.week === 'This week' ? 'Now' : point.week.replace('Week ', 'W')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="surface-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Gauge className="h-4 w-4 text-amber-soft" aria-hidden="true" />
              Algorithmic efficiency
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Built from reviewed optimization comparisons and what you can explain about time and space.
            </p>

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-ink-900/50 p-4">
              <p className="text-xs text-gray-500">Optimization comparisons reviewed</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-white">
                {data.efficiency.comparisonsCompleted}
                <span className="ml-1 text-sm font-medium text-gray-500">of {data.efficiency.comparisonsSuggested} suggested</span>
              </p>
              <ProgressBar
                value={data.efficiency.comparisonsCompleted}
                max={data.efficiency.comparisonsSuggested}
                tone="amber"
                className="mt-3"
                label="Optimization comparisons reviewed"
              />
              <p className="mt-2.5 text-xs leading-relaxed text-gray-500">{data.efficiency.note}</p>
            </div>

            <ul className="mt-5 space-y-3.5">
              {data.efficiency.complexityComfort.map((item) => (
                <li key={item.label}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-gray-300">{item.label}</span>
                    <span className="font-mono text-[11px] text-gray-500">{item.value}/100</span>
                  </div>
                  <ProgressBar value={item.value} tone="amber" className="mt-1.5" label={item.label} />
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Strengths + focus areas */}
      <section aria-label="Strengths and focus areas">
        <SectionHeading
          title="What is working. What to try next."
          description="Strong concepts and focus areas are read from your reflections, hints, and review history. They are not a verdict."
        />
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <article className="surface-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <TrendingUp className="h-4 w-4 text-mint-soft" aria-hidden="true" />
              Strong concepts
            </h3>
            <ul className="mt-4 space-y-3">
              {data.strengths.map((item) => (
                <li key={item.title} className="rounded-xl border border-mint/15 bg-mint/[0.035] p-4">
                  <p className="flex items-start gap-2.5 text-sm font-semibold text-white">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-soft" aria-hidden="true" />
                    {item.title}
                  </p>
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-gray-400">{item.evidence}</p>
                </li>
              ))}
            </ul>
          </article>

          <article className="surface-card p-5 sm:p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Target className="h-4 w-4 text-amber-soft" aria-hidden="true" />
              Focus areas
            </h3>
            <ul className="mt-4 space-y-3">
              {data.focusAreas.map((item) => (
                <li key={item.title} className="rounded-xl border border-amber/15 bg-amber/[0.035] p-4">
                  <p className="flex items-start gap-2.5 text-sm font-semibold text-white">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
                    {item.title}
                  </p>
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-gray-400">{item.evidence}</p>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* Suggested improvements */}
      <section className="surface-card p-5 sm:p-6" aria-labelledby="suggestions-heading">
        <h2 id="suggestions-heading" className="flex items-center gap-2 font-display text-lg font-semibold text-white">
          <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
          Suggested improvements
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-gray-400">
          Three concrete next steps, each tied to a pattern in the demo data. No generic “practise more”.
        </p>
        <div className="mt-4 space-y-3">
          {data.suggestions.map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
            >
              <div className="min-w-0">
                <h3 className="font-display text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-400">{item.detail}</p>
              </div>
              <Link to={item.linkedTo} className="btn-secondary shrink-0 px-3.5 py-2 text-xs">
                {item.linkedLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
