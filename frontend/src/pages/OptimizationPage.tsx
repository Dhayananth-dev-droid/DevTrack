import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BarChart3, CheckCircle2, FlaskConical, Layers, Lightbulb, Timer } from 'lucide-react'
import { optimizationService } from '../api/optimization'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ErrorState, LoadingState } from '../components/States'
import { getLanguage } from '../constants/languages'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getBadgeDefinition } from '../mocks/badges'
import type { Approach, OptimizationCase } from '../types'
import { cn } from '../utils/cn'

function ApproachCard({ approach, highlighted }: { approach: Approach; highlighted: boolean }) {
  const languageLabel = getLanguage(approach.language).label
  const isBaseline = approach.tag === 'Baseline'

  return (
    <article
      className={cn(
        'flex min-w-0 flex-col rounded-2xl border p-5 sm:p-6',
        highlighted ? 'border-mint/25 bg-mint/[0.03]' : 'border-white/[0.08] bg-ink-900/40',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display text-lg font-semibold tracking-tight text-white">{approach.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-gray-400">{approach.summary}</p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]',
            isBaseline ? 'border-white/10 bg-white/[0.04] text-gray-300' : 'border-mint/25 bg-mint/10 text-mint-soft',
          )}
        >
          {approach.tag}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-ink-950/60 p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            Time complexity
          </p>
          <p className={cn('mt-1.5 font-mono text-xl font-semibold', isBaseline ? 'text-amber-soft' : 'text-mint-soft')}>
            {approach.timeComplexity}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-gray-400">{approach.timeExplanation}</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-ink-950/60 p-3.5">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Space complexity
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-gray-100">{approach.spaceComplexity}</p>
          <p className="mt-2 text-xs leading-relaxed text-gray-400">{approach.spaceExplanation}</p>
        </div>
      </div>

      <div className="mt-4 min-w-0 overflow-hidden rounded-xl border border-white/[0.07] bg-ink-950/80">
        <div className="flex items-center justify-between border-b border-white/[0.05] px-3.5 py-2">
          <span className="font-mono text-[10px] text-gray-500">approach.{approach.language === 'python' ? 'py' : approach.language}</span>
          <span className="font-mono text-[10px] text-accent-soft">{languageLabel}</span>
        </div>
        <pre className="max-h-[300px] overflow-auto p-4 font-mono text-xs leading-6 text-gray-200">
          <code>{approach.code}</code>
        </pre>
      </div>

      <dl className="mt-4 space-y-3 border-t border-white/[0.06] pt-4 text-xs leading-relaxed">
        <div>
          <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500">When to use it</dt>
          <dd className="mt-1 text-gray-300">{approach.whenToUse}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500">Trade-off</dt>
          <dd className="mt-1 text-gray-400">{approach.tradeoffs}</dd>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-gray-500">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-gray-600" aria-hidden="true" />
          {approach.passedTests}
        </div>
      </dl>
    </article>
  )
}

export function OptimizationPage() {
  useDocumentTitle('Optimization Arena')
  const [searchParams, setSearchParams] = useSearchParams()
  const { state, completeOptimization } = useDemo()
  const toast = useToast()

  const [cases, setCases] = useState<OptimizationCase[] | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadCases = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const list = await optimizationService.getCases()
      setCases(list)
      const requested = searchParams.get('case')
      setSelectedId(list.some((item) => item.id === requested) ? (requested as string) : list[0]?.id ?? '')
    } catch {
      setError('The demo optimization cases could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
    // The requested case is read once on mount; later URL changes are resolved during render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    void loadCases()
  }, [loadCases])

  const requestedCase = searchParams.get('case')
  const activeCase =
    cases?.find((item) => item.id === requestedCase) ?? cases?.find((item) => item.id === selectedId) ?? cases?.[0] ?? null

  const handleSelectCase = (id: string) => {
    setSelectedId(id)
    setSearchParams({ case: id }, { replace: true })
  }

  const header = (
    <PageHeader
      eyebrow="Optimization Arena"
      title="Make it work. Then understand why it is fast."
      description="Compare a baseline with an improved approach. Read the complexity explanations, check the trade-offs, and decide which version you would ship."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <LoadingState label="Preparing the comparison…" className="min-h-[220px]" />
        <div className="grid gap-5 lg:grid-cols-2">
          <LoadingState label="Loading baseline approach…" className="min-h-[360px]" />
          <LoadingState label="Loading improved approach…" className="min-h-[360px]" />
        </div>
      </div>
    )
  }

  if (error || !activeCase || !cases) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="Optimization Arena did not load" message={error ?? 'No demo comparisons are available.'} onRetry={() => void loadCases()} />
      </div>
    )
  }

  const reviewed = state.optimizationReviewedIds.includes(activeCase.id)
  const baselineOps = activeCase.baseline.illustrativeOperations
  const optimizedOps = activeCase.optimized.illustrativeOperations
  const maxLog = Math.max(Math.log10(Math.max(baselineOps, 1)), Math.log10(Math.max(optimizedOps, 1)), 1)
  const barWidth = (operations: number) => `${Math.max(6, Math.min(100, (Math.log10(Math.max(operations, 1)) / maxLog) * 100))}%`

  const handleReview = () => {
    if (reviewed) return
    const outcome = completeOptimization(activeCase.id, 90)
    if (!outcome.awarded) {
      toast.info('Already reviewed', 'This comparison is already marked as reviewed.')
      return
    }
    toast.success(
      'Comparison reviewed',
      `+${outcome.xpAwarded} XP. ${outcome.leveledUp ? `You reached Level ${outcome.newLevel}.` : 'A daily step was recorded in the demo workspace.'}`,
    )
    outcome.awardedBadges.forEach((badgeId) => {
      const badge = getBadgeDefinition(badgeId)
      if (badge) toast.success('Badge earned', `${badge.name} was added to your badge cabinet.`)
    })
  }

  return (
    <div className="space-y-6">
      {header}

      {/* Case switcher */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-ink-750/60 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-2" role="group" aria-label="Demo comparisons">
          <span className="hidden shrink-0 pl-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500 sm:inline">
            Compare
          </span>
          <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto">
            {cases.map((item) => {
              const active = item.id === activeCase.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCase(item.id)}
                  aria-pressed={active}
                  className={cn(
                    'shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition',
                    active
                      ? 'border-accent/35 bg-accent/[0.12] text-white'
                      : 'border-transparent text-gray-400 hover:bg-white/[0.05] hover:text-gray-200',
                  )}
                >
                  {item.title}
                </button>
              )
            })}
          </div>
        </div>
        <p className="shrink-0 px-1 text-[11px] text-gray-500">Two demo comparison sets. Real benchmarks arrive with Judge0 CE.</p>
      </div>

      {/* Prompt + insight */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="max-w-3xl">
            <p className="eyebrow">The problem</p>
            <p className="mt-2.5 text-sm leading-7 text-gray-300">{activeCase.prompt}</p>
          </div>
          <span className="chip shrink-0">{activeCase.inputScaleLabel}</span>
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber/20 bg-amber/[0.05] p-4">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-gray-200">
            <span className="font-semibold text-white">Key insight: </span>
            {activeCase.keyInsight}
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-gray-500">
          <span className="font-medium text-gray-400">Bottleneck in the baseline: </span>
          {activeCase.bottleneck}
        </p>
      </section>

      {/* Approaches */}
      <section className="grid items-start gap-5 lg:grid-cols-2" aria-label="Approach comparison">
        <ApproachCard approach={activeCase.baseline} highlighted={false} />
        <ApproachCard approach={activeCase.optimized} highlighted />
      </section>

      {/* Operation count + review/benchmark note */}
      <section className="grid items-start gap-5 xl:grid-cols-12" aria-label="Illustrative operation counts and review">
        <article className="surface-card p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <BarChart3 className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              Illustrative operation counts
            </h2>
            <DemoBadge />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Derived from the algorithms at the selected input scale, not measured timings. Bars use a log scale so both are visible.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-gray-300">Baseline · {activeCase.baseline.name}</span>
                <span className="font-mono text-gray-400">{baselineOps.toLocaleString('en-US')}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-slate-500" style={{ width: barWidth(baselineOps) }} />
              </div>
              <p className="mt-1 text-[11px] text-gray-600">{activeCase.baseline.timeComplexity} time · {activeCase.baseline.spaceComplexity} space</p>
            </div>
            <div>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-gray-300">Optimized · {activeCase.optimized.name}</span>
                <span className="font-mono text-mint-soft">{optimizedOps.toLocaleString('en-US')}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-mint" style={{ width: barWidth(optimizedOps) }} />
              </div>
              <p className="mt-1 text-[11px] text-gray-600">{activeCase.optimized.timeComplexity} time · {activeCase.optimized.spaceComplexity} space</p>
            </div>
          </div>

          <p className="mt-5 rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5 text-xs leading-relaxed text-gray-500">
            At {activeCase.inputScaleLabel}, the baseline performs roughly {baselineOps.toLocaleString('en-US')} basic operations in the
            worst case, while the optimized version performs about {optimizedOps.toLocaleString('en-US')}. The real difference in seconds
            and memory will be measured when Judge0 CE is connected.
          </p>
        </article>

        <aside className="surface-card p-5 sm:p-6 xl:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <FlaskConical className="h-4 w-4 text-amber-soft" aria-hidden="true" />
              Benchmarks
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Not connected</span>
          </div>
          <div className="mt-3 rounded-xl border border-amber/20 bg-amber/[0.05] p-4">
            <p className="text-sm font-medium text-gray-200">Measured time and memory are not available yet.</p>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{activeCase.benchmarkNote}</p>
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-5">
            <p className="text-sm font-medium text-gray-200">Reviewed this comparison?</p>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              Marking it reviewed records understanding in the demo workspace. It does not run or submit code.
            </p>
            {reviewed ? (
              <button type="button" disabled className="btn-secondary mt-4 w-full cursor-default opacity-100">
                <CheckCircle2 className="h-4 w-4 text-mint-soft" aria-hidden="true" />
                Comparison reviewed
              </button>
            ) : (
              <button type="button" onClick={handleReview} className="btn-primary mt-4 w-full">
                Mark comparison reviewed · +90 XP
              </button>
            )}
            <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-600" aria-live="polite">
              {reviewed ? 'A daily step was recorded for this account in this browser.' : 'Reviewing the baseline and optimized approach both count.'}
            </p>
          </div>

        </aside>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-ink-750/50 px-5 py-4">
        <p className="text-xs leading-relaxed text-gray-500">
          Want to keep these trade-offs fresh? The hashing and sliding-window ideas are in your revision queue.
        </p>
        <Link to="/memory" className="btn-secondary text-xs">
          Open Algorithm Memory
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
