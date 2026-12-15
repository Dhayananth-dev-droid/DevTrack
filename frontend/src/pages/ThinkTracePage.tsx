import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  GitCommitHorizontal,
  Lightbulb,
  MessageSquareText,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
  type LucideIcon,
} from 'lucide-react'
import { thinkTraceService } from '../api/thinktrace'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ErrorState, LoadingState } from '../components/States'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { ThinkTraceSession, TraceEvent } from '../types'
import { cn } from '../utils/cn'
import { diffLines } from '../utils/diff'

const EVENT_META: Record<TraceEvent['kind'], { icon: LucideIcon; dot: string }> = {
  start: { icon: Play, dot: 'bg-gray-400' },
  hint: { icon: Lightbulb, dot: 'bg-amber' },
  error: { icon: AlertTriangle, dot: 'bg-coral' },
  run: { icon: Terminal, dot: 'bg-accent' },
  revision: { icon: GitCommitHorizontal, dot: 'bg-sky-400' },
  submit: { icon: CheckCircle2, dot: 'bg-mint' },
  reflection: { icon: MessageSquareText, dot: 'bg-rose-400' },
}

function CodeLines({ code, marked, tone }: { code: string; marked: Set<number>; tone: 'removed' | 'added' | 'none' }) {
  const lines = code.split('\n')
  return (
    <div className="overflow-x-auto p-3 font-mono text-[11px] leading-5">
      {lines.map((line, index) => {
        const highlighted = marked.has(index) && tone !== 'none'
        return (
          <div
            key={index}
            className={cn(
              'grid grid-cols-[28px_minmax(0,1fr)] rounded px-1',
              highlighted && (tone === 'removed' ? 'bg-coral/[0.09]' : 'bg-mint/[0.08]'),
            )}
          >
            <span className="select-none pr-3 text-right text-gray-600">{index + 1}</span>
            <span
              className={cn(
                'whitespace-pre',
                highlighted ? (tone === 'removed' ? 'text-coral-soft' : 'text-mint-soft') : 'text-gray-300',
              )}
            >
              {line || ' '}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function ChartCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string
  icon: LucideIcon
  children: React.ReactNode
  className?: string
}) {
  return (
    <article className={cn('surface-card min-w-0 p-5 sm:p-6', className)}>
      <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
        <Icon className="h-4 w-4 text-accent-soft" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </article>
  )
}

export function ThinkTracePage() {
  useDocumentTitle('ThinkTrace')
  const { state, saveThinkTraceReflection } = useDemo()
  const toast = useToast()

  const [session, setSession] = useState<ThinkTraceSession | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentEventIndex, setCurrentEventIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [promptIndex, setPromptIndex] = useState(0)
  const [reflection, setReflection] = useState(state.thinkTraceReflection)

  // Keep the editor in sync when the signed-in account's demo state finishes loading.
  useEffect(() => {
    setReflection(state.thinkTraceReflection)
  }, [state.thinkTraceReflection])

  const loadSession = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await thinkTraceService.getSession()
      setSession(data)
      setCurrentEventIndex(0)
    } catch {
      setError('The demo ThinkTrace session could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSession()
  }, [loadSession])

  // Replay advances one event at a time, then stops at the final reflection.
  useEffect(() => {
    if (!isPlaying || !session) return
    const timer = window.setInterval(() => {
      setCurrentEventIndex((index) => Math.min(index + 1, session.events.length - 1))
    }, 1700)
    return () => window.clearInterval(timer)
  }, [isPlaying, session])

  useEffect(() => {
    if (isPlaying && session && currentEventIndex >= session.events.length - 1) {
      setIsPlaying(false)
    }
  }, [currentEventIndex, isPlaying, session])

  const diff = useMemo(() => {
    if (!session) return { removed: new Set<number>(), added: new Set<number>() }
    return diffLines(session.versions[0].code, session.versions[session.versions.length - 1].code)
  }, [session])

  const header = (
    <PageHeader
      eyebrow="ThinkTrace"
      title="Your first attempt is data, not a verdict."
      description="Replay how a solution changed: code versions, hints opened, errors met, and the difference between your first and final attempt."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
      actions={
        <Link to="/practice?problem=trace-the-call-stack" className="btn-secondary">
          Open this problem
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <LoadingState label="Rebuilding the attempt timeline…" className="min-h-[420px]" />
          <LoadingState label="Loading code versions…" className="min-h-[420px]" />
        </div>
      </div>
    )
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="ThinkTrace did not load" message={error ?? 'No demo attempt is available.'} onRetry={() => void loadSession()} />
      </div>
    )
  }

  const lastIndex = session.events.length - 1
  const safeIndex = Math.min(currentEventIndex, lastIndex)
  const currentEvent = session.events[safeIndex]
  const currentVersion = session.versions.find((version) => version.id === currentEvent.versionId) ?? session.versions[0]
  const initialVersion = session.versions[0]
  const finalVersion = session.versions[session.versions.length - 1]
  const prompts = session.reflectionPrompts
  const activePrompt = prompts[promptIndex % prompts.length]
  const trimmedReflection = reflection.trim()
  const isSaved = state.thinkTraceReflection.length >= 20 && trimmedReflection === state.thinkTraceReflection

  const selectEvent = (index: number) => {
    setIsPlaying(false)
    setCurrentEventIndex(Math.max(0, Math.min(lastIndex, index)))
  }

  const togglePlayback = () => {
    if (isPlaying) {
      setIsPlaying(false)
      return
    }
    if (safeIndex >= lastIndex) setCurrentEventIndex(0)
    setIsPlaying(true)
  }

  const jumpToVersion = (versionId: string) => {
    const eventIndex = session.events.reduce((found, event, index) => (event.versionId === versionId ? index : found), 0)
    selectEvent(eventIndex)
  }

  const handleSaveReflection = () => {
    if (trimmedReflection.length < 20) {
      toast.info('Write a little more first', 'A reflection needs at least 20 characters to be useful later.')
      return
    }
    saveThinkTraceReflection(trimmedReflection)
    toast.success('Reflection saved', 'Your note is saved on this device with the demo ThinkTrace session.')
  }

  const patternItems = [
    { label: 'Hint use', value: '2 of 3 hints opened, both before the final correction.' },
    { label: 'Error recovery', value: `${session.errors.length} errors met, both resolved by the final version.` },
    { label: 'Code change', value: 'A stopping condition was added, then its return value was corrected from 1 to 0.' },
    { label: 'Independence pattern', value: 'Solved after two hints. That is a pattern, not a label.' },
  ]

  return (
    <div className="space-y-6">
      {header}

      {/* Honest scope note */}
      <div className="flex items-start gap-3 rounded-2xl border border-mint/20 bg-mint/[0.04] px-4 py-3.5 sm:px-5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-mint-soft" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-gray-300 sm:text-sm">
          <span className="font-semibold text-white">What ThinkTrace shows: </span>
          learning patterns, hint dependence, error recovery, and improvement. It does not detect AI use and never labels you.
        </p>
      </div>

      {/* Timeline + replay */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ChartCard title="Attempt timeline" icon={GitBranch}>
          <p className="mt-1 text-xs text-gray-500">
            {session.problemTitle} · {session.startedAt}. Select a moment or use the replay controls.
          </p>
          <ol className="mt-4 space-y-1.5">
            {session.events.map((event, index) => {
              const meta = EVENT_META[event.kind]
              const Icon = meta.icon
              const active = index === safeIndex
              return (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => selectEvent(index)}
                    aria-current={active ? 'step' : undefined}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition',
                      active
                        ? 'border-accent/35 bg-accent/[0.08]'
                        : 'border-transparent hover:border-white/[0.07] hover:bg-white/[0.03]',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-ink-900/70',
                        active ? 'text-accent-soft' : 'text-gray-500',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className={cn('font-mono text-[10px]', active ? 'text-accent-soft' : 'text-gray-600')}>{event.timeLabel}</span>
                        <span className={cn('text-sm font-medium', active ? 'text-white' : 'text-gray-300')}>{event.title}</span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-gray-500">{event.detail}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </ChartCard>

        <ChartCard title="Replay" icon={Play} className="xl:sticky xl:top-20">
          <div className="mt-2 rounded-2xl border border-white/[0.07] bg-ink-900/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="chip">{currentVersion.label}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">
                Step {safeIndex + 1} of {session.events.length} · {currentEvent.timeLabel}
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-white/[0.06] bg-ink-950/80">
              <div className="flex items-center justify-between border-b border-white/[0.05] px-3 py-2">
                <span className="font-mono text-[10px] text-gray-500">trace_attempt.py</span>
                <span className="font-mono text-[10px] text-accent-soft">Python</span>
              </div>
              <div className="min-h-[132px]">
                <CodeLines code={currentVersion.code} marked={new Set<number>()} tone="none" />
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/[0.06] bg-ink-900/60 px-3.5 py-3">
              <p className="text-xs font-semibold text-gray-200">
                {currentEvent.timeLabel} · {currentEvent.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-400">{currentEvent.detail}</p>
              <p className="mt-2 border-t border-white/[0.06] pt-2 text-[11px] leading-relaxed text-gray-500">{currentVersion.note}</p>
            </div>

            {/* Controls */}
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => selectEvent(safeIndex - 1)}
                  disabled={safeIndex === 0}
                  className="btn-secondary h-9 w-9 px-0"
                  aria-label="Previous replay step"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" onClick={togglePlayback} className="btn-primary h-10 px-4 text-xs">
                  {isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                  {isPlaying ? 'Pause replay' : safeIndex >= lastIndex ? 'Replay from start' : 'Play replay'}
                </button>
                <button
                  type="button"
                  onClick={() => selectEvent(safeIndex + 1)}
                  disabled={safeIndex >= lastIndex}
                  className="btn-secondary h-9 w-9 px-0"
                  aria-label="Next replay step"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <label htmlFor="replay-range" className="sr-only">
                Replay position
              </label>
              <input
                id="replay-range"
                type="range"
                min={0}
                max={lastIndex}
                step={1}
                value={safeIndex}
                onChange={(event) => selectEvent(Number(event.target.value))}
                className="mt-4 h-1.5 w-full cursor-pointer accent-[#818CF8]"
              />
            </div>
          </div>

          {/* Version history */}
          <div className="mt-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Code version history</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {session.versions.map((version) => {
                const active = version.id === currentVersion.id
                return (
                  <button
                    key={version.id}
                    type="button"
                    onClick={() => jumpToVersion(version.id)}
                    aria-pressed={active}
                    className={cn(
                      'rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-accent/35 bg-accent/[0.08]'
                        : 'border-white/[0.07] bg-ink-900/40 hover:border-white/[0.16]',
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn('font-mono text-[11px] font-semibold', active ? 'text-accent-soft' : 'text-gray-300')}>
                        {version.id}
                      </span>
                      <span className="font-mono text-[10px] text-gray-600">{version.timestamp}</span>
                    </span>
                    <span className="mt-1.5 block text-[11px] leading-snug text-gray-400">{version.changeSummary}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Initial vs final */}
      <ChartCard title="Initial vs final solution" icon={GitBranch}>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs leading-relaxed text-gray-500">
            {finalVersion.changeSummary} Changed lines are highlighted; unchanged lines stay plain.
          </p>
          <div className="flex items-center gap-3 text-[10px] text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-coral/70" aria-hidden="true" />
              Removed or replaced
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-mint/70" aria-hidden="true" />
              Added or changed
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-coral/20 bg-coral/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3.5 py-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-coral-soft">Initial · {initialVersion.id}</p>
                <p className="mt-0.5 text-xs text-gray-400">{initialVersion.label}</p>
              </div>
              <span className="font-mono text-[10px] text-gray-600">{initialVersion.timestamp}</span>
            </div>
            <CodeLines code={initialVersion.code} marked={diff.removed} tone="removed" />
          </div>

          <div className="min-w-0 rounded-2xl border border-mint/20 bg-mint/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-3.5 py-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-mint-soft">Final · {finalVersion.id}</p>
                <p className="mt-0.5 text-xs text-gray-400">{finalVersion.label}</p>
              </div>
              <span className="font-mono text-[10px] text-gray-600">{finalVersion.timestamp}</span>
            </div>
            <CodeLines code={finalVersion.code} marked={diff.added} tone="added" />
          </div>
        </div>
      </ChartCard>

      {/* Attempt comparison + error history */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <article className="surface-card min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-white">Attempt comparison</h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Each run is kept beside the previous one. Progress is visible even when the first test count was zero.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.08em] text-gray-500">
                  <th className="py-2.5 pr-3 font-medium">Attempt</th>
                  <th className="px-3 py-2.5 font-medium">Tests</th>
                  <th className="px-3 py-2.5 font-medium">Complexity</th>
                  <th className="px-3 py-2.5 font-medium">Hints</th>
                  <th className="py-2.5 pl-3 font-medium">Independence note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {session.attempts.map((attempt) => {
                  const passedAll = attempt.testsPassed === attempt.testsTotal
                  return (
                    <tr key={attempt.id} className="align-top">
                      <td className="py-3 pr-3">
                        <span className="font-medium text-gray-200">{attempt.label}</span>
                        <span className="mt-1 block max-w-[210px] text-[11px] leading-relaxed text-gray-500">{attempt.summary}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn('font-mono font-semibold', passedAll ? 'text-mint-soft' : 'text-coral-soft')}>
                          {attempt.testsPassed} / {attempt.testsTotal}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] leading-relaxed text-gray-300">{attempt.estimatedComplexity}</td>
                      <td className="px-3 py-3 font-mono text-gray-300">{attempt.hintsUsed}</td>
                      <td className="py-3 pl-3 text-[11px] leading-relaxed text-gray-400">{attempt.independence}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </article>

        <article className="surface-card min-w-0 p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-white">Error history</h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Errors are kept with what fixed them. A resolved error is evidence of learning, not a mark against you.
          </p>
          <div className="mt-4 space-y-3">
            {session.errors.map((item) => (
              <div key={item.id} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/25 bg-coral/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-coral-soft">
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    {item.type}
                  </span>
                  <span className="font-mono text-[10px] text-gray-600">{item.timestamp}</span>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-gray-100">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.detail}</p>
                <p className="mt-3 flex items-start gap-2 rounded-lg border border-mint/15 bg-mint/[0.04] px-3 py-2.5 text-xs leading-relaxed text-gray-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-soft" aria-hidden="true" />
                  <span>
                    <span className="font-medium text-mint-soft">Resolved: </span>
                    {item.resolution}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* Reflection + pattern summary */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <MessageSquareText className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              Reflection panel
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Private · saved on this device</span>
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-soft">Prompt</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-200">{activePrompt}</p>
            <button
              type="button"
              onClick={() => setPromptIndex((index) => (index + 1) % prompts.length)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 transition hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Try another prompt
            </button>
          </div>

          <label htmlFor="thinktrace-reflection" className="field-label mt-4">
            Your reflection
          </label>
          <textarea
            id="thinktrace-reflection"
            value={reflection}
            onChange={(event) => setReflection(event.target.value)}
            rows={5}
            maxLength={800}
            placeholder="The first attempt failed because…"
            className="field-input resize-y leading-relaxed"
            aria-describedby="thinktrace-reflection-help"
          />
          <div id="thinktrace-reflection-help" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className={trimmedReflection.length >= 20 ? 'text-mint-soft' : 'text-gray-500'}>
              {trimmedReflection.length} characters · 20 minimum
            </span>
            {isSaved ? (
              <span className="inline-flex items-center gap-1.5 text-mint-soft">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Saved
              </span>
            ) : (
              <span className="text-gray-600">Unsaved changes</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveReflection}
            disabled={trimmedReflection.length < 20 || trimmedReflection === state.thinkTraceReflection}
            className="btn-primary mt-4 w-full sm:w-auto"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Reflection saved
              </>
            ) : (
              'Save reflection'
            )}
          </button>
        </article>

        <aside className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              Patterns in this attempt
            </h2>
            <DemoBadge />
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            A plain-language summary of what the timeline shows. No prediction, no score, no label.
          </p>
          <dl className="mt-4 space-y-3">
            {patternItems.map((item) => (
              <div key={item.label} className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500">{item.label}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-gray-300">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[11px] leading-relaxed text-gray-600">
            Real ThinkTrace data will come from a future attempt-history API. This page does not claim to detect AI use.
          </p>
        </aside>
      </div>
    </div>
  )
}
