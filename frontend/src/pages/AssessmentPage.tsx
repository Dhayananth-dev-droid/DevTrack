import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  LockKeyhole,
  RefreshCw,
  Rocket,
  Sprout,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import { assessmentService } from '../api/assessment'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { AssessmentResult, AssessmentTrack } from '../types'
import { cn } from '../utils/cn'
import { getStartingLevelLabel } from '../utils/levels'

const TRACK_ICONS: Record<AssessmentTrack, LucideIcon> = {
  Beginner: Sprout,
  Intermediate: Compass,
  Advanced: Rocket,
}

export function AssessmentPage() {
  useDocumentTitle('Skill assessment')
  const { state, saveAssessment } = useDemo()
  const toast = useToast()

  const [tracks] = useState(() => assessmentService.getTracks())
  const [questions] = useState(() => assessmentService.getQuestions())
  const [step, setStep] = useState(0)
  const [track, setTrack] = useState<AssessmentTrack | null>(null)
  const [answers, setAnswers] = useState<Array<number | null>>(() => questions.map(() => null))
  const [result, setResult] = useState<AssessmentResult | null>(null)

  const totalSteps = questions.length + 2
  const stepLabels = ['Starting point', ...questions.map((_, index) => `Question ${index + 1}`), 'Your result']
  const currentQuestion = step >= 1 && step <= questions.length ? questions[step - 1] : null
  const currentAnswer = currentQuestion ? answers[step - 1] : null

  const finishAssessment = () => {
    const selectedTrack: AssessmentTrack = track ?? 'Beginner'
    const score = questions.reduce((total, question, index) => total + (answers[index] === question.correctIndex ? 1 : 0), 0)
    const nextResult: AssessmentResult = {
      track: selectedTrack,
      score,
      total: questions.length,
      completedAt: new Date().toISOString(),
      startingLevel: getStartingLevelLabel(selectedTrack),
    }
    saveAssessment(nextResult)
    setResult(nextResult)
    setStep(questions.length + 1)
    toast.success('Starting point saved', 'It stays private on this device and is never shown as a public rank.')
  }

  const goNext = () => {
    if (!currentQuestion || currentAnswer === null) return
    if (step < questions.length) {
      setStep((current) => current + 1)
      return
    }
    finishAssessment()
  }

  const retake = () => {
    setStep(0)
    setTrack(null)
    setAnswers(questions.map(() => null))
    setResult(null)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow="Starting assessment"
        title={step === totalSteps - 1 ? 'Starting point saved.' : 'Find your starting point.'}
        description="Three short questions, no timer. This is a private starting point for your recommendations — never a public ranking."
        badges={
          <>
            <DemoBadge />
            <span className="chip">
              <LockKeyhole className="h-3 w-3 text-gray-400" aria-hidden="true" />
              Private to you
            </span>
          </>
        }
      />

      {/* Progress */}
      <ol className="grid grid-cols-5 gap-2" aria-label="Assessment progress">
        {stepLabels.map((label, index) => {
          const reached = index <= step
          const current = index === step
          return (
            <li key={label} aria-current={current ? 'step' : undefined} className="min-w-0">
              <div className={cn('h-1.5 rounded-full transition-colors', reached ? 'bg-accent' : 'bg-white/[0.07]')} aria-hidden="true" />
              <p className={cn('mt-2 hidden truncate text-[11px] sm:block', current ? 'font-medium text-white' : reached ? 'text-gray-400' : 'text-gray-600')}>
                {label}
              </p>
            </li>
          )
        })}
      </ol>
      <p className="-mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500 sm:hidden">
        Step {step + 1} of {totalSteps} · {stepLabels[step]}
      </p>

      {/* Step 0: choose track */}
      {step === 0 ? (
        <section className="surface-card p-5 sm:p-7" aria-labelledby="assessment-track-heading">
          {state.assessment ? (
            <div className="mb-5 rounded-xl border border-mint/20 bg-mint/[0.05] px-4 py-3.5 text-xs leading-relaxed text-gray-300" role="status">
              You already have a saved starting point:{' '}
              <span className="font-medium text-mint-soft">{state.assessment.startingLevel}</span> ({state.assessment.track} track). Retaking
              the assessment replaces it on this device.
            </div>
          ) : null}

          <h2 id="assessment-track-heading" className="font-display text-xl font-semibold text-white">
            Where are you starting from?
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-400">
            Choose the closest fit. It shapes your starting-level label and today’s recommendations. You can still practise any open topic
            on the skill tree.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-3" role="group" aria-label="Choose a starting track">
            {tracks.map((option) => {
              const Icon = TRACK_ICONS[option.id]
              const selected = track === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTrack(option.id)}
                  className={cn(
                    'flex flex-col rounded-2xl border p-4 text-left transition duration-200',
                    selected
                      ? 'border-accent/45 bg-accent/[0.09] shadow-[0_16px_40px_-24px_rgba(99,102,241,0.6)]'
                      : 'border-white/[0.07] bg-ink-900/50 hover:border-white/[0.16] hover:bg-ink-900',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl border',
                        selected ? 'border-accent/35 bg-accent/15 text-accent-soft' : 'border-white/[0.08] bg-white/[0.03] text-gray-400',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded-full border',
                        selected ? 'border-accent bg-accent text-white' : 'border-white/15',
                      )}
                      aria-hidden="true"
                    >
                      {selected ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-white">{option.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{option.description}</p>
                  <p className={cn('mt-3 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed', selected ? 'text-accent-soft' : 'text-gray-500')}>
                    {option.signal}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Link to="/dashboard" className="btn-ghost justify-center">
              Skip for now
            </Link>
            <button type="button" onClick={() => setStep(1)} disabled={!track} className="btn-primary">
              Continue to questions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Steps 1..3: questions */}
      {currentQuestion ? (
        <section className="surface-card p-5 sm:p-7" aria-labelledby="assessment-question-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-soft">
              Question {step} of {questions.length}
            </span>
            <span className="chip">{currentQuestion.skill}</span>
          </div>

          <h2 id="assessment-question-heading" className="mt-4 text-balance font-display text-xl font-semibold leading-snug text-white sm:text-[1.4rem]">
            {currentQuestion.prompt}
          </h2>

          {currentQuestion.code ? (
            <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950 p-4 font-mono text-xs leading-6 text-gray-200">
              <code>{currentQuestion.code}</code>
            </pre>
          ) : null}

          <div className="mt-5 space-y-2.5" role="radiogroup" aria-labelledby="assessment-question-heading">
            {currentQuestion.options.map((option, index) => {
              const selected = currentAnswer === index
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setAnswers((previous) => previous.map((value, answerIndex) => (answerIndex === step - 1 ? index : value)))
                  }}
                  className={cn(
                    'flex w-full items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left text-sm transition',
                    selected
                      ? 'border-accent/45 bg-accent/[0.09] text-white'
                      : 'border-white/[0.07] bg-ink-900/50 text-gray-300 hover:border-white/[0.16] hover:bg-ink-900',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] font-semibold',
                      selected ? 'border-accent/50 bg-accent text-white' : 'border-white/10 bg-white/[0.03] text-gray-500',
                    )}
                    aria-hidden="true"
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{option}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            <button type="button" onClick={goNext} disabled={currentAnswer === null} className="btn-primary">
              {step === questions.length ? 'See my starting point' : 'Next question'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 4: result */}
      {step === totalSteps - 1 && result ? (
        <section className="surface-card p-5 sm:p-7" aria-labelledby="assessment-result-heading">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-mint/25 bg-mint/10 text-mint-soft">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-5">Private starting point</p>
            <h2 id="assessment-result-heading" className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              You are ready to begin.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-400">
              You answered <span className="font-semibold text-white">{result.score} of {result.total}</span> questions correctly. This
              score is saved only on this device for the demo. It is not a ranking and never appears on your public profile.
            </p>
          </div>

          <dl className="mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-center">
              <dt className="text-[10px] uppercase tracking-[0.12em] text-gray-500">Questions</dt>
              <dd className="mt-1.5 font-display text-lg font-semibold text-white">
                {result.score} / {result.total}
              </dd>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-center">
              <dt className="text-[10px] uppercase tracking-[0.12em] text-gray-500">Chosen track</dt>
              <dd className="mt-1.5 font-display text-lg font-semibold text-white">{result.track}</dd>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-center">
              <dt className="text-[10px] uppercase tracking-[0.12em] text-gray-500">Starting path</dt>
              <dd className="mt-1.5 font-display text-lg font-semibold text-accent-soft">{result.startingLevel}</dd>
            </div>
          </dl>

          <div className="mt-7 border-t border-white/[0.06] pt-6">
            <h3 className="font-display text-base font-semibold text-white">A quick look at your answers</h3>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">
              No leaderboard points, no public badge. Just a private snapshot to help you choose the next step.
            </p>
            <ul className="mt-4 space-y-3">
              {questions.map((question, index) => {
                const correct = answers[index] === question.correctIndex
                const chosen = answers[index]
                return (
                  <li key={question.id} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-4">
                    <div className="flex items-start gap-3">
                      {correct ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-soft" aria-hidden="true" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-coral" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <p className="text-xs font-semibold text-gray-200">
                            Question {index + 1} · {question.skill}
                          </p>
                          <span className={cn('font-mono text-[10px] uppercase tracking-[0.08em]', correct ? 'text-mint-soft' : 'text-coral-soft')}>
                            {correct ? 'Correct' : 'Not quite'}
                          </span>
                        </div>
                        {!correct ? (
                          <p className="mt-1.5 text-xs leading-relaxed text-gray-400">
                            You chose <span className="text-gray-300">“{chosen !== null ? question.options[chosen] : 'No answer'}”</span>. The
                            correct answer is <span className="text-mint-soft">“{question.options[question.correctIndex]}”</span>.
                          </p>
                        ) : null}
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{question.explanation}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 border-t border-white/[0.06] pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <button type="button" onClick={retake} className="btn-ghost justify-center">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retake assessment
            </button>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link to="/skill-tree" className="btn-secondary justify-center">
                Open skill tree
              </Link>
              <Link to="/dashboard" className="btn-primary justify-center">
                Go to dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
