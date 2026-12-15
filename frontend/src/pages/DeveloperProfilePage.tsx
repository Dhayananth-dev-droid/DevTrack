import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, ArrowLeft, BarChart3, Languages, Network, Sparkles, Trophy, UserRound } from 'lucide-react'
import { communityService } from '../api/community'
import { Avatar } from '../components/Avatar'
import { BadgeMedal } from '../components/BadgeMedal'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { SkillTree } from '../components/SkillTree'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { BADGES, getBadgeDefinition } from '../mocks/badges'
import type { OwnProfileContext } from '../mocks/developers'
import type { DeveloperProfile, SkillDimensionKey, SkillNode } from '../types'
import {
  CHART_COLORS,
  chartTooltipItemStyle,
  chartTooltipLabelStyle,
  chartTooltipStyle,
  formatChartDay,
  formatChartDayLong,
} from '../utils/chartTheme'
import { cn } from '../utils/cn'
import { SKILL_STATE_META } from '../utils/skills'

const SIGNAL_TONES: Record<SkillDimensionKey, 'accent' | 'amber' | 'mint' | 'sky' | 'rose'> = {
  problemSolving: 'accent',
  algorithmicEfficiency: 'amber',
  conceptMastery: 'mint',
  codingIndependence: 'sky',
  languageProficiency: 'rose',
}

function nodeTone(node: SkillNode): 'mint' | 'amber' | 'accent' | 'gray' {
  if (node.state === 'mastered') return 'mint'
  if (node.state === 'suggested-next') return 'amber'
  if (node.state === 'learning') return 'accent'
  return 'gray'
}

export function DeveloperProfilePage() {
  const { username } = useParams<{ username: string }>()
  const handle = (username ?? '').replace(/^@/, '')
  const { user } = useAuth()
  const { state } = useDemo()

  const [profile, setProfile] = useState<DeveloperProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useDocumentTitle(profile ? `${profile.displayName} · Developer profile` : 'Developer profile')

  const ownContext = useMemo<OwnProfileContext | undefined>(() => {
    if (!user) return undefined
    return {
      username: user.username,
      xp: state.xp,
      currentStreak: state.currentStreak,
      bestStreak: state.bestStreak,
      earnedBadgeIds: state.earnedBadgeIds,
      completedQuestCount: 14 + state.completedQuestIds.length,
      assessmentTrack: state.assessment?.track ?? null,
    }
  }, [
    state.assessment?.track,
    state.bestStreak,
    state.completedQuestIds.length,
    state.currentStreak,
    state.earnedBadgeIds,
    state.xp,
    user,
  ])

  const loadProfile = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setProfile(null)
    setSelectedNodeId(null)
    try {
      const next = await communityService.getDeveloperProfile(handle, ownContext)
      setProfile(next)
      if (next) {
        const suggested = next.skillTree.find((node) => node.state === 'suggested-next')
        setSelectedNodeId(suggested?.id ?? next.skillTree[0]?.id ?? null)
      }
    } catch {
      setError('The demo developer profile could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
    // The retry counter re-runs this same request without changing the handle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle, ownContext, attempt])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  const isOwnProfile = Boolean(user && profile && user.username.toLowerCase() === profile.handle.toLowerCase())

  const header = (
    <PageHeader
      eyebrow="Developer profile"
      title={profile?.displayName ?? 'Developer profile'}
      description={
        profile?.role ??
        'A public view of how someone practices: skill signals, languages, activity, growth, and concept mastery.'
      }
      badges={
        <>
          <DemoBadge />
          {isOwnProfile ? <DemoBadge kind="prototype" label="Your demo profile" /> : null}
        </>
      }
      actions={
        <Link to="/community" className="btn-secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to community
        </Link>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <LoadingState label="Building this demo developer profile…" className="min-h-[300px]" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState
          title="Profile did not load"
          message={error}
          onRetry={() => setAttempt((value) => value + 1)}
        />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        {header}
        <EmptyState
          icon={UserRound}
          title="No developer with that handle"
          description="This demo profile does not exist. Pick someone from the community feed or a leaderboard circle to see a sample profile."
          action={
            <Link to="/community" className="btn-primary">
              Back to community
            </Link>
          }
        />
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.1em] text-gray-600">
          Prototype · all public developer profiles use demo data
        </p>
      </div>
    )
  }

  const selectedNode = profile.skillTree.find((node) => node.id === selectedNodeId) ?? profile.skillTree[0] ?? null
  const selectedMeta = selectedNode ? SKILL_STATE_META[selectedNode.state] : null
  const algorithmicSignals = profile.skillIndicators.filter((indicator) => indicator.key !== 'languageProficiency')
  const earnedBadges = profile.badges.flatMap((id) => {
    const badge = getBadgeDefinition(id)
    return badge ? [badge] : []
  })

  return (
    <div className="space-y-6">
      {header}

      {/* Hero card */}
      <article className="surface-card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-accent/25 via-[#1B2440] to-mint/15 sm:h-28" aria-hidden="true" />
        <div className="relative px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="-mt-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <Avatar
                name={profile.displayName}
                tone={profile.avatarTone}
                size="xl"
                className="ring-4 ring-[#151D2F]"
              />
              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">{profile.displayName}</p>
                  <span className="chip">@{profile.handle}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{profile.role}</p>
                <p className="mt-1 text-xs text-gray-500">
                  {profile.joinedLabel} · {profile.circle} circle
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/60 px-3.5 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">XP</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-white">{profile.xp.toLocaleString('en-US')}</dd>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/60 px-3.5 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Level</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-white">{profile.level}</dd>
                <p className="mt-0.5 truncate text-[10px] text-gray-500">{profile.levelTitle}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/60 px-3.5 py-3">
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Rhythm</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-white">{profile.currentStreak}d</dd>
                <p className="mt-0.5 text-[10px] text-gray-500">Best {profile.bestStreak}d</p>
              </div>
            </dl>
          </div>

          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-gray-300">{profile.bio}</p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-ink-900/50 px-3 py-1.5 text-[11px] text-gray-500">
            <Sparkles className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
            Best rhythm {profile.bestStreak} days · {earnedBadges.length} {earnedBadges.length === 1 ? 'badge' : 'badges'} earned
          </p>
        </div>
      </article>

      {/* Skill tree + separate skill signals */}
      <div className="grid items-start gap-5 xl:grid-cols-12">
        <section className="surface-card min-w-0 p-5 sm:p-6 xl:col-span-8" aria-labelledby="profile-skill-tree-heading">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="profile-skill-tree-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Network className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Skill tree
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-gray-500">
                A learning map, not a score. Select any node to read its state and mastery signal. Scroll sideways to explore every
                branch.
              </p>
            </div>
            <span className="chip">Read-only public preview</span>
          </div>

          <SkillTree
            nodes={profile.skillTree}
            selectedId={selectedNode?.id ?? null}
            onSelect={setSelectedNodeId}
            className="mt-4"
          />

          {selectedNode && selectedMeta ? (
            <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-sm font-semibold text-white">{selectedNode.name}</p>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
                      selectedMeta.pill,
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', selectedMeta.dot)} aria-hidden="true" />
                    {selectedMeta.label}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-gray-600">{selectedNode.category}</span>
                </div>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-gray-400">{selectedNode.description}</p>
              </div>
              <div className="w-full shrink-0 sm:w-36">
                <div className="mb-1.5 flex justify-between text-[11px] text-gray-500">
                  <span>Mastery signal</span>
                  <span className="font-mono">{selectedNode.mastery}/100</span>
                </div>
                <ProgressBar value={selectedNode.mastery} tone={nodeTone(selectedNode)} label={`${selectedNode.name} mastery signal`} />
              </div>
            </div>
          ) : null}
        </section>

        <aside className="surface-card p-5 sm:p-6 xl:col-span-4" aria-labelledby="profile-signals-heading">
          <h2 id="profile-signals-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <BarChart3 className="h-4 w-4 text-accent-soft" aria-hidden="true" />
            Algorithmic skill signals
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Four separate problem-solving signals, never combined into one total. Language comfort is shown in its own section.
          </p>
          <ul className="mt-4 space-y-4">
            {algorithmicSignals.map((indicator) => (
              <li key={indicator.key}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-gray-200">{indicator.label}</p>
                  <span className="font-mono text-[11px] text-gray-400">{indicator.score}/100</span>
                </div>
                <ProgressBar
                  value={indicator.score}
                  tone={SIGNAL_TONES[indicator.key]}
                  className="mt-2"
                  label={`${indicator.label} signal`}
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">{indicator.note}</p>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Languages practiced + concept mastery */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="surface-card p-5 sm:p-6" aria-labelledby="profile-languages-heading">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="profile-languages-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Languages className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Languages practiced
              </h2>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-gray-500">
                Language comfort is reported separately from algorithmic skill. Being fluent in a language does not raise the skill
                signals above.
              </p>
            </div>
            <DemoBadge label="Sample" />
          </div>

          {profile.languages.length === 0 ? (
            <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-sm leading-relaxed text-gray-400">
              No practice languages recorded yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {profile.languages.map((item) => (
                <li key={item.language}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-gray-100">{item.label}</p>
                    <span className="font-mono text-[11px] text-gray-400">{item.comfort}/100 comfort</span>
                  </div>
                  <ProgressBar value={item.comfort} tone="sky" className="mt-2" label={`${item.label} comfort`} />
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{item.note}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card p-5 sm:p-6" aria-labelledby="profile-concepts-heading">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="profile-concepts-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Concept mastery
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                A per-concept mastery signal. Each concept moves on its own, so a strong average never hides a weak area.
              </p>
            </div>
            <DemoBadge label="Sample" />
          </div>

          <ul className="mt-4 space-y-4">
            {profile.conceptMastery.map((point) => (
              <li key={point.concept}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-gray-200">{point.concept}</p>
                  <span className="font-mono text-[11px] text-gray-400">{point.mastery}/100</span>
                </div>
                <ProgressBar
                  value={point.mastery}
                  tone={point.mastery >= 70 ? 'mint' : point.mastery >= 45 ? 'amber' : 'coral'}
                  className="mt-2"
                  label={`${point.concept} mastery`}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Activity + badges */}
      <div className="grid items-start gap-5 xl:grid-cols-12">
        <section className="surface-card min-w-0 p-5 sm:p-6 xl:col-span-7" aria-labelledby="profile-activity-heading">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="profile-activity-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <Activity className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Recent activity
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                Focused minutes over the last 14 days. Short sessions count; gaps are shown as they are, without judgment.
              </p>
            </div>
            <DemoBadge label="Sample" />
          </div>
          <div
            className="mt-4 h-[210px] w-full"
            role="img"
            aria-label="Bar chart of sample focused practice minutes over the last 14 days."
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={profile.activity} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatChartDay}
                  tick={{ fill: CHART_COLORS.tick, fontSize: 10.5 }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={10}
                  minTickGap={22}
                />
                <YAxis tick={{ fill: CHART_COLORS.tick, fontSize: 11 }} axisLine={false} tickLine={false} width={42} allowDecimals={false} />
                <Tooltip
                  contentStyle={chartTooltipStyle}
                  labelStyle={chartTooltipLabelStyle}
                  itemStyle={chartTooltipItemStyle}
                  labelFormatter={(label) => formatChartDayLong(String(label))}
                  cursor={{ fill: 'rgba(255,255,255,0.035)' }}
                />
                <Bar dataKey="minutes" name="Focused minutes" fill={CHART_COLORS.mint} radius={[4, 4, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-gray-600">
            Prototype activity chart built from sample minutes. It is not a live session log.
          </p>
        </section>

        <section className="surface-card p-5 sm:p-6 xl:col-span-5" aria-labelledby="profile-badges-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="profile-badges-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Trophy className="h-4 w-4 text-amber-soft" aria-hidden="true" />
              Badges earned
            </h2>
            <span className="chip">
              {earnedBadges.length} of {BADGES.length}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Rewards for quality, consistency, and independence, not for solve count.
          </p>

          {earnedBadges.length === 0 ? (
            <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-sm leading-relaxed text-gray-400">
              No badges earned yet. The first reflection unlocks First Quest.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {earnedBadges.map((badge) => (
                <li
                  key={badge.id}
                  className="flex items-start gap-3 rounded-xl border border-amber/15 bg-amber/[0.035] p-3"
                >
                  <BadgeMedal icon={badge.icon} earned size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{badge.name}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-gray-500">{badge.criteria}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Growth timeline */}
      <section className="surface-card p-5 sm:p-6" aria-labelledby="profile-growth-heading">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 id="profile-growth-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              Growth timeline
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Milestones that show how this person practices: reflections, rhythm, independence, and reviewed trade-offs.
            </p>
          </div>
          <DemoBadge label="Sample" />
        </div>

        {profile.growthTimeline.length === 0 ? (
          <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-sm leading-relaxed text-gray-400">
            No growth milestones recorded yet.
          </p>
        ) : (
          <ol className="mt-4 grid gap-3.5 md:grid-cols-2 xl:grid-cols-4">
            {profile.growthTimeline.map((item) => (
              <li
                key={`${item.period}-${item.headline}`}
                className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">{item.period}</span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-gray-400">
                    {item.tag}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-sm font-semibold leading-snug text-white">{item.headline}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.detail}</p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="text-center text-[11px] leading-relaxed text-gray-600">
        Prototype public profile built from demo data. No real community activity or private account details are shown.
      </p>
    </div>
  )
}
