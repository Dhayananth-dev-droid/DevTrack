import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Scale, SlidersHorizontal, Users } from 'lucide-react'
import { leaderboardService, type LeaderboardData } from '../api/leaderboard'
import { Avatar } from '../components/Avatar'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { LeaderboardEntry, LeaderboardMetricKey } from '../types'
import { cn } from '../utils/cn'
import { getCircleForXp, LEADERBOARD_CIRCLES } from '../utils/community'

type CircleFilter = 'my' | (typeof LEADERBOARD_CIRCLES)[number]

const CIRCLE_FILTERS: CircleFilter[] = ['my', ...LEADERBOARD_CIRCLES]

function formatMetric(value: number, key: LeaderboardMetricKey): string {
  if (key === 'xp') return value.toLocaleString('en-US')
  if (key === 'growth') return `+${value}`
  if (key === 'consistency') return `${value}d`
  return String(value)
}

const WHY_CARDS = [
  {
    icon: Scale,
    title: 'Circles keep it fair',
    text: 'First steps, Building rhythm, and Deep practice are separate groups. A beginner is never ranked against a veteran with a two-year head start.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Pick the metric that fits',
    text: 'XP, quest completion, consistency, skill growth, and independence each tell a different story. You choose which one to view.',
  },
  {
    icon: BarChart3,
    title: 'Solving is not the only signal',
    text: 'Solve count alone never decides a position. A short reflection, a steady rhythm, or a solved error can move you just as much.',
  },
]

export function LeaderboardPage() {
  useDocumentTitle('Leaderboard')
  const { user } = useAuth()
  const { state, level } = useDemo()

  const [data, setData] = useState<LeaderboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [metricKey, setMetricKey] = useState<LeaderboardMetricKey>('xp')
  const [circleFilter, setCircleFilter] = useState<CircleFilter>('my')

  const loadLeaderboard = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setData(await leaderboardService.getLeaderboard())
    } catch {
      setError('The demo leaderboard could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadLeaderboard()
  }, [loadLeaderboard])

  const ownEntry = useMemo<LeaderboardEntry | null>(() => {
    if (!user) return null
    return {
      handle: user.username,
      displayName: user.username,
      avatarTone: 'indigo',
      circle: getCircleForXp(state.xp),
      level: level.level,
      metrics: {
        xp: state.xp,
        quests: 14 + state.completedQuestIds.length,
        consistency: state.currentStreak,
        growth: 15,
        independence: 61,
      },
      isYou: true,
    }
  }, [level.level, state.completedQuestIds.length, state.currentStreak, state.xp, user])

  const header = (
    <PageHeader
      eyebrow="Leaderboard"
      title="No single global rank."
      description="Compare inside your circle, by one metric at a time. A beginner is never ranked against a veteran, and solve count alone never decides anything."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
      actions={
        <Link to="/community" className="btn-secondary">
          <Users className="h-4 w-4" aria-hidden="true" />
          Open community feed
        </Link>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <LoadingState label="Grouping practitioners into fair circles…" className="min-h-[160px]" />
        <LoadingState label="Reading the demo leaderboard…" className="min-h-[360px]" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="Leaderboard did not load" message={error ?? 'No demo leaderboard is available.'} onRetry={() => void loadLeaderboard()} />
      </div>
    )
  }

  const allEntries: LeaderboardEntry[] = ownEntry ? [...data.entries, ownEntry] : data.entries
  const activeMetric = data.metrics.find((metric) => metric.key === metricKey) ?? data.metrics[0]
  const myCircle = ownEntry?.circle ?? LEADERBOARD_CIRCLES[0]
  const activeCircle = circleFilter === 'my' ? myCircle : circleFilter

  const circleCount = (circle: string) => allEntries.filter((entry) => entry.circle === circle).length
  const rows = allEntries
    .filter((entry) => entry.circle === activeCircle)
    .sort(
      (a, b) =>
        b.metrics[metricKey] - a.metrics[metricKey] ||
        b.metrics.xp - a.metrics.xp ||
        a.displayName.localeCompare(b.displayName),
    )

  return (
    <div className="space-y-6">
      {header}

      {/* Controls */}
      <section className="surface-card p-5 sm:p-6" aria-label="Leaderboard controls">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start lg:gap-4">
          <span className="shrink-0 pt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Rank by</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a leaderboard metric">
            {data.metrics.map((metric) => (
              <button
                key={metric.key}
                type="button"
                aria-pressed={metricKey === metric.key}
                onClick={() => setMetricKey(metric.key)}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-xs font-medium transition',
                  metricKey === metric.key
                    ? 'border-accent/40 bg-accent/[0.13] text-white'
                    : 'border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200',
                )}
              >
                {metric.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-3 rounded-xl border border-white/[0.06] bg-ink-900/50 px-3.5 py-3 text-xs leading-relaxed text-gray-400">
          <span className="font-semibold text-gray-200">{activeMetric.label}: </span>
          {activeMetric.description}
        </p>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.06] pt-4 lg:flex-row lg:items-center lg:gap-4">
          <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Circle</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a leaderboard circle">
            {CIRCLE_FILTERS.map((filter) => {
              const circleName = filter === 'my' ? myCircle : filter
              const label = filter === 'my' ? 'My circle' : circleName
              const active = circleFilter === filter
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCircleFilter(filter)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition',
                    active
                      ? 'border-white/20 bg-white/[0.09] text-white'
                      : 'border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200',
                  )}
                >
                  {label}
                  {filter === 'my' ? <span className="text-[10px] text-gray-500">· {circleName}</span> : null}
                  <span className="font-mono text-[10px] opacity-60">{circleCount(circleName)}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Circle table */}
      <section className="surface-card min-w-0 p-5 sm:p-6" aria-labelledby="circle-table-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-soft">Your selected circle</p>
            <h2 id="circle-table-heading" className="mt-1 font-display text-xl font-semibold tracking-tight text-white">
              {activeCircle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Ranked by {activeMetric.label} inside this circle only. There is no global position.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {circleFilter === 'my' && ownEntry ? (
              <span className="chip">
                Your circle · {ownEntry.displayName}
              </span>
            ) : null}
            <span className="chip">{rows.length} practitioners</span>
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No practitioners in this circle yet"
            description="Choose another circle or metric to see a different view."
            className="mt-4"
          />
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.08em] text-gray-500">
                  <th className="w-16 py-2.5 pr-3 font-medium">Rank</th>
                  <th className="py-2.5 pr-4 font-medium">Practitioner</th>
                  {data.metrics.map((metric) => (
                    <th
                      key={metric.key}
                      className={cn(
                        'px-4 py-2.5 text-right font-medium',
                        metric.key === metricKey ? 'text-accent-soft' : 'text-gray-500',
                      )}
                    >
                      {metric.label}
                      {metric.key === metricKey ? <span className="sr-only"> (sorted)</span> : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {rows.map((entry, index) => {
                  const rank = index + 1
                  const profileHandle = entry.isYou ? (user?.username ?? entry.handle) : entry.handle
                  return (
                    <tr key={`${entry.circle}-${entry.handle}`} className={cn('transition', entry.isYou ? 'bg-accent/[0.08]' : 'hover:bg-white/[0.025]')}>
                      <td className="py-3.5 pr-3">
                        <span
                          className={cn(
                            'inline-flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-semibold',
                            rank === 1
                              ? 'border-amber/30 bg-amber/10 text-amber-soft'
                              : rank <= 3
                                ? 'border-accent/25 bg-accent/10 text-accent-soft'
                                : 'border-white/[0.07] bg-white/[0.03] text-gray-400',
                          )}
                        >
                          {rank}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/developers/${encodeURIComponent(profileHandle)}`}
                          className="group inline-flex items-center gap-3 rounded-xl"
                          aria-label={`View ${entry.displayName}’s developer profile`}
                        >
                          <Avatar name={entry.displayName} tone={entry.avatarTone} size="sm" />
                          <span className="min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-gray-100 transition group-hover:text-accent-soft">{entry.displayName}</span>
                              {entry.isYou ? (
                                <span className="rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent-soft">You</span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-gray-500">
                              @{entry.handle} · Level {entry.level}
                            </span>
                          </span>
                        </Link>
                      </td>
                      {data.metrics.map((metric) => (
                        <td
                          key={metric.key}
                          className={cn(
                            'px-4 py-3.5 text-right font-mono text-xs',
                            metric.key === metricKey ? 'bg-white/[0.025] font-semibold text-white' : 'text-gray-400',
                          )}
                        >
                          {formatMetric(entry.metrics[metric.key], metric.key)}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-ink-900/50 px-4 py-3.5 text-xs leading-relaxed text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Ranks are calculated only inside the selected circle and only for the chosen metric. There is no combined total and no global
            position.
          </p>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-gray-600">Prototype · demo data</span>
        </div>
      </section>

      {/* Why circles */}
      <section className="grid gap-4 lg:grid-cols-3" aria-label="Why Momentum Circles are fairer">
        {WHY_CARDS.map((item) => (
          <article key={item.title} className="surface-card p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-accent-soft">
              <item.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="mt-3.5 font-display text-base font-semibold text-white">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.text}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
