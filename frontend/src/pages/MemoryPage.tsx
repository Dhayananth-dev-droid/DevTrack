import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Brain,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Lightbulb,
  Sparkles,
  Target,
} from 'lucide-react'
import { memoryService, type MemoryData } from '../api/memory'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { ErrorState, LoadingState } from '../components/States'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getBadgeDefinition } from '../mocks/badges'
import { cn } from '../utils/cn'
import { relativeDayLabel } from '../utils/date'

const REVIEW_XP = 40

export function MemoryPage() {
  useDocumentTitle('Algorithm Memory')
  const { state, completeRevision } = useDemo()
  const toast = useToast()

  const [data, setData] = useState<MemoryData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [challengeIndex, setChallengeIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const loadMemory = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const next = await memoryService.getMemoryData()
      setData(next)
      setChallengeIndex((current) => Math.min(current, Math.max(0, next.challenges.length - 1)))
    } catch {
      setError('The demo memory queue could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadMemory()
  }, [loadMemory])

  const goToChallenge = (delta: number) => {
    const total = data?.challenges.length ?? 0
    if (total === 0) return
    setChallengeIndex((current) => (current + delta + total) % total)
    setSelectedOption(null)
    setSubmitted(false)
  }

  const header = (
    <PageHeader
      eyebrow="Algorithm Memory"
      title="Remember the idea, not just the problem."
      description="Spaced-repetition reminders for concepts you have learned, with short summaries, common traps, and two-minute revision challenges."
      badges={
        <>
          <DemoBadge />
          <DemoBadge kind="prototype" />
        </>
      }
      actions={
        <a href="#revision" className="btn-primary">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Start a revision
        </a>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <LoadingState label="Sorting concepts by next review…" className="min-h-[420px]" />
          <LoadingState label="Preparing a retrieval challenge…" className="min-h-[420px]" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="Algorithm Memory did not load" message={error ?? 'No demo revision data is available.'} onRetry={() => void loadMemory()} />
      </div>
    )
  }

  const dueCount = data.concepts.filter((concept) => concept.status === 'due' && !state.revisionReviewedIds.includes(concept.id)).length
  const reviewedToday = data.concepts.filter((concept) => state.revisionReviewedIds.includes(concept.id)).length
  const activeChallenge = data.challenges[challengeIndex % data.challenges.length]
  const reviewed = state.revisionReviewedIds.includes(activeChallenge.conceptId)
  const isCorrect = selectedOption === activeChallenge.correctIndex

  const handleMarkReviewed = () => {
    if (reviewed) return
    const outcome = completeRevision({
      conceptId: activeChallenge.conceptId,
      xp: REVIEW_XP,
      badgeId: activeChallenge.conceptId === 'recursion' ? 'recursion-rookie' : undefined,
    })
    if (!outcome.awarded) {
      toast.info('Already reviewed', 'This concept is already marked as reviewed for today.')
      goToChallenge(1)
      return
    }
    toast.success(
      'Concept reviewed',
      `+${outcome.xpAwarded} XP. The spaced reminder for ${activeChallenge.conceptName} is reset for today.`,
    )
    outcome.awardedBadges.forEach((badgeId) => {
      const badge = getBadgeDefinition(badgeId)
      if (badge) toast.success('Badge earned', `${badge.name} was added to your badge cabinet.`)
    })
    goToChallenge(1)
  }

  const optionClass = (index: number): string => {
    const selected = selectedOption === index
    if (submitted) {
      if (index === activeChallenge.correctIndex) return 'border-mint/35 bg-mint/[0.07] text-white'
      if (selected) return 'border-coral/35 bg-coral/[0.07] text-gray-200'
      return 'border-white/[0.06] bg-ink-900/30 text-gray-500'
    }
    if (selected) return 'border-accent/45 bg-accent/[0.09] text-white'
    return 'border-white/[0.07] bg-ink-900/50 text-gray-300 hover:border-white/[0.16] hover:bg-ink-900'
  }

  return (
    <div className="space-y-6">
      {header}

      {/* Quick stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="surface-card flex items-center gap-3.5 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber/25 bg-amber/10 text-amber-soft">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-white">{dueCount}</p>
            <p className="mt-1.5 text-xs text-gray-500">Concepts due today</p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3.5 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-mint/25 bg-mint/10 text-mint-soft">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-white">{reviewedToday}</p>
            <p className="mt-1.5 text-xs text-gray-500">Reviewed in this demo session</p>
          </div>
        </div>
        <div className="surface-card flex items-center gap-3.5 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-soft">
            <Brain className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-white">{data.concepts.length}</p>
            <p className="mt-1.5 text-xs text-gray-500">Concepts in memory</p>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        {/* Revision queue */}
        <section className="min-w-0" aria-labelledby="memory-queue-heading">
          <div className="mb-3">
            <h2 id="memory-queue-heading" className="font-display text-lg font-semibold text-white">
              Revision queue
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              Each card is a small reminder of an idea you have already met. Due cards come first in your attention, not as a punishment.
            </p>
          </div>

          <div className="space-y-3.5">
            {data.concepts.map((concept) => {
              const reviewedConcept = state.revisionReviewedIds.includes(concept.id)
              const isDue = concept.status === 'due' && !reviewedConcept
              const strengthTone = concept.strength >= 70 ? 'mint' : concept.strength >= 45 ? 'amber' : 'coral'
              return (
                <article
                  key={concept.id}
                  className={cn(
                    'rounded-2xl border p-4 sm:p-5',
                    isDue ? 'border-amber/25 bg-amber/[0.035]' : 'border-white/[0.07] bg-ink-750/80',
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-semibold text-white">{concept.name}</h3>
                      <p className="mt-1 text-[11px] text-gray-500">
                        Last reviewed {relativeDayLabel(concept.lastReviewed)} ·{' '}
                        {reviewedConcept
                          ? 'Spaced reminder reset for today'
                          : concept.status === 'due'
                            ? 'Spaced reminder due today'
                            : `Next review ${concept.intervalLabel.toLowerCase()}`}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium',
                        reviewedConcept
                          ? 'border-mint/25 bg-mint/10 text-mint-soft'
                          : isDue
                            ? 'border-amber/30 bg-amber/10 text-amber-soft'
                            : 'border-white/[0.08] bg-white/[0.03] text-gray-400',
                      )}
                    >
                      {reviewedConcept ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : null}
                      {reviewedConcept ? 'Reviewed today' : concept.intervalLabel}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-gray-300">{concept.summary}</p>

                  <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-mint/15 bg-mint/[0.035] p-3.5">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-mint-soft">
                        <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                        Key idea
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{concept.keyIdea}</p>
                    </div>
                    <div className="rounded-xl border border-amber/15 bg-amber/[0.035] p-3.5">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-soft">
                        <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        Common trap
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{concept.commonTrap}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    <div className="flex min-w-[160px] flex-1 items-center gap-2.5">
                      <ProgressBar value={concept.strength} tone={strengthTone} label={`${concept.name} memory strength`} />
                      <span className="shrink-0 font-mono text-[11px] text-gray-500">{concept.strength}/100</span>
                    </div>
                    {concept.linkedProblemSlug ? (
                      <Link
                        to={`/practice?problem=${concept.linkedProblemSlug}`}
                        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent-soft transition hover:text-white"
                      >
                        Practice a related problem
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* Mini revision challenge */}
        <aside id="revision" className="scroll-mt-24 xl:sticky xl:top-20">
          <div className="surface-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Mini revision
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToChallenge(-1)}
                  className="rounded-lg border border-white/10 p-1.5 text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
                  aria-label="Previous revision challenge"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-[44px] text-center font-mono text-[11px] text-gray-500">
                  {challengeIndex + 1} / {data.challenges.length}
                </span>
                <button
                  type="button"
                  onClick={() => goToChallenge(1)}
                  className="rounded-lg border border-white/10 p-1.5 text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
                  aria-label="Next revision challenge"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              Retrieval beats rereading. Answer one question, check the explanation, then mark the concept reviewed.
            </p>

            <div className="mt-4 rounded-2xl border border-white/[0.07] bg-ink-900/60 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip border-accent/20 bg-accent/[0.07] text-accent-soft">{activeChallenge.conceptName}</span>
                {reviewed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Reviewed today
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-gray-600">+{REVIEW_XP} XP on first review</span>
                )}
              </div>

              <h3 id="revision-question" className="mt-3 text-balance font-display text-base font-semibold leading-snug text-white">
                {activeChallenge.question}
              </h3>

              {activeChallenge.code ? (
                <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.06] bg-ink-950 p-3.5 font-mono text-[11px] leading-5 text-gray-300">
                  <code>{activeChallenge.code}</code>
                </pre>
              ) : null}

              <div className="mt-4 space-y-2.5" role="radiogroup" aria-labelledby="revision-question">
                {activeChallenge.options.map((option, index) => {
                  const selected = selectedOption === index
                  const correctOption = submitted && index === activeChallenge.correctIndex
                  const wrongSelected = submitted && selected && index !== activeChallenge.correctIndex
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={submitted}
                      onClick={() => setSelectedOption(index)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition disabled:cursor-default',
                        optionClass(index),
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold',
                          correctOption
                            ? 'border-mint/40 bg-mint/15 text-mint-soft'
                            : wrongSelected
                              ? 'border-coral/40 bg-coral/10 text-coral-soft'
                              : selected
                                ? 'border-accent/50 bg-accent text-white'
                                : 'border-white/10 bg-white/[0.03] text-gray-500',
                        )}
                        aria-hidden="true"
                      >
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1 pt-0.5 leading-relaxed">{option}</span>
                      {correctOption ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-soft" aria-hidden="true" /> : null}
                      {wrongSelected ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-coral" aria-hidden="true" /> : null}
                    </button>
                  )
                })}
              </div>

              {!submitted ? (
                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  disabled={selectedOption === null}
                  className="btn-primary mt-4 w-full"
                >
                  Check answer
                </button>
              ) : (
                <>
                  <div
                    className={cn(
                      'mt-4 rounded-xl border p-4',
                      isCorrect ? 'border-mint/20 bg-mint/[0.05]' : 'border-coral/20 bg-coral/[0.05]',
                    )}
                    role="status"
                  >
                    <p className={cn('text-sm font-semibold', isCorrect ? 'text-mint-soft' : 'text-coral-soft')}>
                      {isCorrect ? 'Correct.' : 'Not quite yet.'}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-300">{activeChallenge.explanation}</p>
                  </div>

                  {isCorrect ? (
                    reviewed ? (
                      <div className="mt-4">
                        <p className="rounded-xl border border-mint/20 bg-mint/[0.05] px-4 py-3 text-xs leading-relaxed text-mint-soft">
                          This concept is already reviewed today. The spaced reminder will bring it back later.
                        </p>
                        <button type="button" onClick={() => goToChallenge(1)} className="btn-secondary mt-3 w-full">
                          Next challenge
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <button type="button" onClick={handleMarkReviewed} className="btn-mint mt-4 w-full">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Mark reviewed · +{REVIEW_XP} XP
                        </button>
                        <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-600">
                          Records one daily step and resets the reminder for {activeChallenge.conceptName}.
                        </p>
                      </>
                    )
                  ) : (
                    <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOption(null)
                          setSubmitted(false)
                        }}
                        className="btn-secondary flex-1"
                      >
                        Try this one again
                      </button>
                      <button type="button" onClick={() => goToChallenge(1)} className="btn-ghost flex-1">
                        Next challenge
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Revisit + weak topics */}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="surface-card p-5 sm:p-6" aria-labelledby="revisit-heading">
          <h2 id="revisit-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Target className="h-4 w-4 text-accent-soft" aria-hidden="true" />
            Questions to revisit
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Problems that would teach you something new if you met them again with a clearer idea.
          </p>
          <ul className="mt-4 space-y-3">
            {data.revisit.map((item) => (
              <li key={item.slug} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-semibold text-white">{item.title}</h3>
                      <span className="chip">{item.topic}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.reason}</p>
                    <p className="mt-1.5 font-mono text-[10px] text-gray-600">Last attempt: {item.lastAttempt}</p>
                  </div>
                  <Link to={`/practice?problem=${item.slug}`} className="btn-secondary shrink-0 px-3 py-2 text-xs">
                    Revisit
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card p-5 sm:p-6" aria-labelledby="weak-topics-heading">
          <h2 id="weak-topics-heading" className="font-display text-base font-semibold text-white">
            Weak-topic tracking
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Where the next practice step will help most. A low signal is a direction, not a judgement.
          </p>
          <ul className="mt-4 space-y-4">
            {data.weakTopics.map((topic) => (
              <li key={topic.topic}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-gray-200">{topic.topic}</span>
                  <span className="font-mono text-[11px] text-gray-500">{topic.mastery}/100</span>
                </div>
                <ProgressBar
                  value={topic.mastery}
                  tone={topic.mastery >= 45 ? 'amber' : 'coral'}
                  className="mt-2"
                  label={`${topic.topic} mastery signal`}
                />
                <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{topic.signal}</p>
              </li>
            ))}
          </ul>
          <Link to="/skill-tree" className="btn-secondary mt-5 text-xs">
            See how these topics connect
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  )
}
