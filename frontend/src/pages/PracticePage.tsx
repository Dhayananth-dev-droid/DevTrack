import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Clock, LockKeyhole, Sparkles } from 'lucide-react'
import { questionService } from '../api/questions'
import { CodeWorkbench } from '../components/CodeWorkbench'
import { DemoBadge } from '../components/DemoBadge'
import { LearningAssistant } from '../components/LearningAssistant'
import { PageHeader } from '../components/PageHeader'
import { ProblemBody } from '../components/ProblemBody'
import { ErrorState, LoadingState } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { Problem } from '../types'
import { cn } from '../utils/cn'

const DIFFICULTY_TEXT: Record<Problem['difficulty'], string> = {
  Easy: 'text-mint-soft',
  Medium: 'text-amber-soft',
  Hard: 'text-coral-soft',
}

export function PracticePage() {
  useDocumentTitle('Practice Arena')
  const [searchParams, setSearchParams] = useSearchParams()
  const [problems, setProblems] = useState<Problem[] | null>(null)
  const [selectedSlug, setSelectedSlug] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [assistantOpen, setAssistantOpen] = useState(false)

  const loadProblems = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const list = await questionService.getProblems()
      setProblems(list)
      const requested = searchParams.get('problem')
      setSelectedSlug(list.some((problem) => problem.slug === requested) ? (requested as string) : list[0]?.slug ?? '')
    } catch {
      setError('The demo problem set could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
    // The initial problem is chosen from the URL once on mount; later URL changes are read below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    void loadProblems()
  }, [loadProblems])

  const requestedSlug = searchParams.get('problem')
  const activeProblem =
    problems?.find((problem) => problem.slug === requestedSlug) ??
    problems?.find((problem) => problem.slug === selectedSlug) ??
    problems?.[0] ??
    null

  const handleSelectProblem = (slug: string) => {
    setSelectedSlug(slug)
    setSearchParams({ problem: slug }, { replace: true })
  }

  const header = (
    <PageHeader
      eyebrow="Practice Arena"
      title="One problem. Full attention."
      description="Read on the left, build on the right. Hints open one at a time, drafts stay in this browser, and the full solution waits until you ask."
      badges={
        <>
          <DemoBadge />
          <span className="chip">
            <LockKeyhole className="h-3 w-3 text-gray-400" aria-hidden="true" />
            Execution off · demo mode
          </span>
        </>
      }
      actions={
        <button type="button" onClick={() => setAssistantOpen(true)} className="btn-primary" disabled={!activeProblem}>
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
        <div className="grid gap-5 lg:grid-cols-2">
          <LoadingState label="Opening the problem statement…" className="min-h-[420px]" />
          <LoadingState label="Preparing the demo code workspace…" className="min-h-[420px]" />
        </div>
      </div>
    )
  }

  if (error || !activeProblem || !problems) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState
          title="Practice Arena did not load"
          message={error ?? 'No demo problems are available right now.'}
          onRetry={() => void loadProblems()}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}

      {/* Problem switcher */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-ink-750/60 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-2" role="group" aria-label="Demo problems">
          <span className="hidden shrink-0 pl-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500 sm:inline">
            Demo set
          </span>
          <div className="no-scrollbar flex min-w-0 gap-1.5 overflow-x-auto">
            {problems.map((problem) => {
              const active = problem.slug === activeProblem.slug
              return (
                <button
                  key={problem.id}
                  type="button"
                  onClick={() => handleSelectProblem(problem.slug)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition',
                    active
                      ? 'border-accent/35 bg-accent/[0.12] text-white'
                      : 'border-transparent text-gray-400 hover:bg-white/[0.05] hover:text-gray-200',
                  )}
                >
                  <span className={cn('h-1.5 w-1.5 rounded-full', problem.difficulty === 'Easy' ? 'bg-mint' : problem.difficulty === 'Medium' ? 'bg-amber' : 'bg-coral')} aria-hidden="true" />
                  {problem.title}
                </button>
              )
            })}
          </div>
        </div>
        <p className="shrink-0 px-1 text-[11px] text-gray-500">
          Only these four demo problems are connected. A real questions API comes later.
        </p>
      </div>

      {/* Split workspace */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        {/* Left: statement */}
        <article className="surface-card min-w-0 p-5 sm:p-6">
          <div className="border-b border-white/[0.06] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-soft">Problem statement</span>
              <span className={cn('ml-auto text-xs font-semibold', DIFFICULTY_TEXT[activeProblem.difficulty])}>{activeProblem.difficulty}</span>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">{activeProblem.title}</h2>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {activeProblem.topics.map((topic) => (
                <span key={topic} className="chip border-accent/20 bg-accent/[0.07] text-accent-soft">
                  {topic}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                About {activeProblem.estimatedMinutes} min
              </span>
            </div>
          </div>

          <div className="pt-5">
            <ProblemBody key={activeProblem.id} problem={activeProblem} allowSolution />
          </div>
        </article>

        {/* Right: editor + output */}
        <div className="min-w-0 xl:sticky xl:top-20">
          <CodeWorkbench key={activeProblem.id} problem={activeProblem} editorHeight={380} />
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-accent/15 bg-accent/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent-soft">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-gray-200">Want a nudge without the answer?</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  The Learning guide gives scripted hints, asks guiding questions, and helps you read an error.
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setAssistantOpen(true)} className="btn-secondary shrink-0 text-xs">
              Open guide
            </button>
          </div>
        </div>
      </div>

      <LearningAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        problemSlug={activeProblem.slug}
        problemTitle={activeProblem.title}
        contextLabel="Practice Arena"
      />
    </div>
  )
}
