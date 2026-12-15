import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react'
import { questService, type AdaptationInfo, type ComebackInfo } from '../api/quests'
import { CodeWorkbench } from '../components/CodeWorkbench'
import { DemoBadge } from '../components/DemoBadge'
import { LearningAssistant } from '../components/LearningAssistant'
import { PageHeader } from '../components/PageHeader'
import { ProblemBody } from '../components/ProblemBody'
import { ErrorState, LoadingState } from '../components/States'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getBadgeDefinition } from '../mocks/badges'
import type { Quest, QuestHistoryItem } from '../types'
import { cn } from '../utils/cn'
import { relativeDayLabel, toLocalISODate } from '../utils/date'

const MIN_REFLECTION_LENGTH = 20

export function DailyQuestPage() {
  useDocumentTitle('Daily Quest')
  const { state, isQuestComplete, completeQuest } = useDemo()
  const toast = useToast()

  const [quest, setQuest] = useState<Quest | null>(null)
  const [history, setHistory] = useState<QuestHistoryItem[]>([])
  const [comeback, setComeback] = useState<ComebackInfo | null>(null)
  const [adaptation, setAdaptation] = useState<AdaptationInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [solutionRevealed, setSolutionRevealed] = useState(false)
  const [reflection, setReflection] = useState('')
  const [isCompleting, setIsCompleting] = useState(false)

  const loadQuest = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [todayQuest, historyItems, comebackInfo, adaptationInfo] = await Promise.all([
        questService.getTodayQuest(),
        questService.getQuestHistory(),
        questService.getComebackQuest(),
        questService.getDifficultyAdaptation(),
      ])
      setQuest(todayQuest)
      setHistory(historyItems)
      setComeback(comebackInfo)
      setAdaptation(adaptationInfo)
    } catch {
      setError('Today’s demo quest could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadQuest()
  }, [loadQuest])

  const header = (
    <PageHeader
      eyebrow="Daily Quest"
      title="Today’s story. One focused problem."
      description="A story-driven challenge with a reflection at the end. XP rewards quality and independence, and a missed day never resets your worth."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
      actions={
        <button type="button" onClick={() => setAssistantOpen(true)} className="btn-primary" disabled={!quest}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Learning guide
        </button>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <LoadingState label="Opening today’s story…" className="min-h-[220px]" />
        <div className="grid gap-5 lg:grid-cols-2">
          <LoadingState label="Preparing the problem…" className="min-h-[360px]" />
          <LoadingState label="Preparing the workspace and reflection…" className="min-h-[360px]" />
        </div>
      </div>
    )
  }

  if (error || !quest || !comeback || !adaptation) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState
          title="Daily Quest did not load"
          message={error ?? 'Today’s demo quest is not available right now.'}
          onRetry={() => void loadQuest()}
        />
      </div>
    )
  }

  const completed = isQuestComplete(quest.id)
  const savedReflection = state.reflections[quest.id] ?? ''
  const written = reflection.trim().length
  const canComplete = written >= MIN_REFLECTION_LENGTH && !isCompleting

  const handleComplete = async () => {
    if (completed || isCompleting) return
    if (written < MIN_REFLECTION_LENGTH) {
      toast.info('Add a short reflection first', `Write at least ${MIN_REFLECTION_LENGTH} characters about how your approach worked.`)
      return
    }

    setIsCompleting(true)
    await new Promise<void>((resolve) => window.setTimeout(resolve, 500))
    const outcome = completeQuest({
      questId: quest.id,
      xp: quest.xp,
      reflection: reflection.trim(),
      badgeIds: solutionRevealed ? [] : ['independent-solver'],
    })
    setIsCompleting(false)

    if (!outcome.awarded) {
      toast.info('Already complete', 'Today’s quest is already in your trail.')
      return
    }

    toast.success(
      'Quest complete',
      `+${outcome.xpAwarded} XP. ${outcome.leveledUp ? `You reached Level ${outcome.newLevel}.` : 'Your reflection was saved to the quest trail.'}`,
    )
    outcome.awardedBadges.forEach((badgeId) => {
      const badge = getBadgeDefinition(badgeId)
      if (badge) toast.success('Badge earned', `${badge.name} was added to your badge cabinet.`)
    })
  }

  const todayItem: QuestHistoryItem | null = completed
    ? {
        id: quest.id,
        title: quest.title,
        theme: quest.topics.join(' · '),
        difficulty: quest.difficulty,
        completedAt: toLocalISODate(),
        xp: quest.xp,
        reflection: savedReflection,
        kind: 'completed',
      }
    : null
  const trail: QuestHistoryItem[] = todayItem ? [todayItem, ...history] : history

  return (
    <div className="space-y-6">
      {header}

      {/* Story hero */}
      <article className="surface-card relative overflow-hidden p-5 sm:p-7">
        <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-amber/[0.10] blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-accent/[0.10] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-soft">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Today’s daily quest
            </span>
            {completed ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed today
              </span>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">
                  <Flame className="h-3 w-3 text-amber" aria-hidden="true" />
                  {state.currentStreak}-day rhythm
                </span>
                <span className="chip">Daily step waiting</span>
              </div>
            )}
          </div>

          <h2 className="mt-4 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[2.35rem]">
            {quest.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-400">{quest.subtitle}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
            <span className="font-semibold text-amber-soft">{quest.difficulty}</span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              {quest.estimatedMinutes} min
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
              +{quest.xp} XP
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageSquareText className="h-3.5 w-3.5 text-mint" aria-hidden="true" />
              Reflection required
            </span>
          </div>

          <div className="mt-6 grid gap-5 border-t border-white/[0.06] pt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">The story</p>
              <div className="mt-3 space-y-3.5">
                {quest.story.map((paragraph, index) => (
                  <p key={index} className={cn('leading-7 text-gray-300', index === 0 ? 'text-[15px]' : 'text-sm')}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-mint/20 bg-mint/[0.05] p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-mint-soft">
                  <Target className="h-4 w-4" aria-hidden="true" />
                  Objective
                </p>
                <p className="mt-2 text-sm leading-relaxed text-gray-200">{quest.objective}</p>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-ink-900/50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-amber-soft">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  Reward
                </p>
                <p className="mt-2 text-xs leading-relaxed text-gray-400">{quest.reward}</p>
              </div>
              <a href="#quest-workspace" className="btn-primary w-full">
                Open the workspace
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </article>

      {/* Problem + workspace */}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
        <article className="surface-card min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-soft">The problem</p>
              <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">{quest.problem.title}</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {quest.topics.map((topic) => (
                <span key={topic} className="chip border-accent/20 bg-accent/[0.07] text-accent-soft">
                  {topic}
                </span>
              ))}
            </div>
          </div>
          <div className="pt-5">
            <ProblemBody
              key={quest.problem.id}
              problem={quest.problem}
              allowSolution
              onSolutionRevealed={() => setSolutionRevealed(true)}
            />
          </div>
        </article>

        <div id="quest-workspace" className="min-w-0 scroll-mt-24 space-y-5">
          <CodeWorkbench key={quest.problem.id} problem={quest.problem} editorHeight={340} />

          {/* Reflection */}
          <article className="surface-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <MessageSquareText className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Reflection
              </h2>
              {completed ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Saved · +{quest.xp} XP
                </span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Part of the quest</span>
              )}
            </div>

            {completed ? (
              <div className="mt-4">
                <div className="rounded-xl border border-mint/20 bg-mint/[0.05] px-4 py-3 text-xs leading-relaxed text-mint-soft" role="status">
                  Quest complete. +{quest.xp} XP and one daily step recorded. Your reflection is saved in the quest trail below.
                </div>
                <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Your saved reflection</p>
                <blockquote className="mt-2 whitespace-pre-line rounded-xl border border-white/[0.07] bg-ink-900/60 p-4 text-sm leading-relaxed text-gray-300">
                  {savedReflection || reflection}
                </blockquote>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link to="/dashboard" className="btn-secondary">
                    Back to dashboard
                  </Link>
                  <Link to="/practice" className="btn-ghost">
                    Keep practising
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
                  <p className="text-sm leading-relaxed text-gray-300">
                    <span className="font-semibold text-white">Prompt: </span>
                    {quest.reflectionPrompt}
                  </p>
                </div>

                <label htmlFor="quest-reflection" className="field-label mt-4">
                  Your reflection
                </label>
                <textarea
                  id="quest-reflection"
                  value={reflection}
                  onChange={(event) => setReflection(event.target.value)}
                  rows={5}
                  maxLength={700}
                  placeholder="I noticed that…"
                  className="field-input resize-y leading-relaxed"
                  aria-describedby="quest-reflection-help"
                  disabled={isCompleting}
                />
                <div id="quest-reflection-help" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className={written >= MIN_REFLECTION_LENGTH ? 'text-mint-soft' : 'text-gray-500'}>
                    {written} written · {MIN_REFLECTION_LENGTH} minimum
                  </span>
                  <span className="text-gray-600">Saved to this browser only</span>
                </div>

                {solutionRevealed ? (
                  <p className="mt-3 rounded-xl border border-amber/20 bg-amber/[0.05] px-3.5 py-3 text-[11px] leading-relaxed text-gray-400">
                    You opened the reference solution, so this reflection will not count toward the Independent Solver badge. Your XP still
                    counts — understanding the approach matters.
                  </p>
                ) : (
                  <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-gray-500">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-soft" aria-hidden="true" />
                    Without opening the reference solution, this reflection can unlock the Independent Solver badge.
                  </p>
                )}

                <button type="button" onClick={() => void handleComplete()} disabled={!canComplete} className="btn-primary mt-4 h-11 w-full">
                  {isCompleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving your reflection…
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Complete quest · +{quest.xp} XP
                    </>
                  )}
                </button>
                <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-600">
                  Completing records XP, your daily step, and this reflection in the demo workspace.
                </p>
              </>
            )}
          </article>
        </div>
      </div>

      {/* Trail, rhythm, comeback, adaptation */}
      <section className="grid gap-5 xl:grid-cols-12" aria-label="Quest trail and daily rhythm">
        <article className="surface-card min-w-0 p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">Quest trail</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">Demo history</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Each entry keeps the reflection, not just the result. Comeback quests sit beside regular ones with no penalty.
          </p>

          <ol className="mt-4 space-y-3">
            {trail.map((item) => (
              <li key={`${item.id}-${item.completedAt}`} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                <div className="flex items-start gap-3.5">
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                      item.kind === 'comeback'
                        ? 'border-sky-400/25 bg-sky-400/10 text-sky-300'
                        : 'border-mint/25 bg-mint/10 text-mint-soft',
                    )}
                  >
                    {item.kind === 'comeback' ? (
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white">{item.title}</h3>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          {item.theme} · {item.difficulty} · {relativeDayLabel(item.completedAt)}
                          {item.kind === 'comeback' ? ' · Comeback quest' : ''}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-medium text-accent-soft">+{item.xp} XP</span>
                    </div>
                    {item.reflection ? (
                      <p className="mt-2 border-l-2 border-white/10 pl-3 text-xs italic leading-relaxed text-gray-400">
                        “{item.reflection}”
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <div className="space-y-5 xl:col-span-5">
          {/* Rhythm */}
          <article className="surface-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Flame className="h-4 w-4 text-amber" aria-hidden="true" />
                Daily rhythm
              </h2>
              <span className={cn('rounded-full border px-2.5 py-1 text-[11px] font-medium', completed ? 'border-mint/25 bg-mint/10 text-mint-soft' : 'border-white/[0.08] bg-white/[0.03] text-gray-400')}>
                {completed ? 'Today’s step is done' : 'One step waiting'}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
                <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Current</dt>
                <dd className="mt-1 font-display text-xl font-bold text-white">{state.currentStreak}d</dd>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
                <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Best</dt>
                <dd className="mt-1 font-display text-xl font-bold text-white">{state.bestStreak}d</dd>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
                <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Today</dt>
                <dd className="mt-1 font-display text-xl font-bold text-white">{state.dailyStepDate === toLocalISODate() ? state.dailyStepCount : 0}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-gray-500">
              A missed day lowers the streak, never your progress. One small quest is always enough to start again.
            </p>
          </article>

          {/* Comeback */}
          <article className="surface-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <RotateCcw className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Need a gentle restart?
              </h2>
              <span className="chip">{comeback.minutes} min</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              {comeback.title}. A lighter option for days when the full quest feels like too much.
            </p>
            <p className="mt-3 rounded-xl border border-sky-400/15 bg-sky-400/[0.04] p-3.5 text-sm leading-relaxed text-gray-300">
              {comeback.description}
            </p>
            <Link to={comeback.href} className="btn-secondary mt-4 w-full">
              Open the warm-up problem
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          {/* Adaptation */}
          <article className="surface-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <RefreshCw className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Next quest adapts to you
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-accent-soft">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {adaptation.label}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-gray-300">{adaptation.summary}</p>
            <p className="mt-2.5 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-gray-500">{adaptation.next}</p>
          </article>
        </div>
      </section>

      <LearningAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        problemSlug={quest.problem.slug}
        problemTitle={quest.problem.title}
        contextLabel="Daily Quest"
      />
    </div>
  )
}
