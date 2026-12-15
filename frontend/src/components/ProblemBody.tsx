import { useState } from 'react'
import { CheckCircle2, Eye, Lightbulb, LockKeyhole, ShieldAlert } from 'lucide-react'
import { ConfirmDialog } from './ConfirmDialog'
import { DemoBadge } from './DemoBadge'
import { LANGUAGES } from '../constants/languages'
import type { Language, Problem } from '../types'
import { cn } from '../utils/cn'

function InlineText({ text }: { text: string }) {
  const parts = text.split('`')
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[0.85em] text-gray-100">
            {part}
          </code>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

const HINT_LABELS: Record<number, string> = {
  1: 'A conceptual nudge',
  2: 'A more specific direction',
  3: 'Algorithmic guidance',
}

interface ProblemBodyProps {
  problem: Problem
  allowSolution?: boolean
  onSolutionRevealed?: () => void
}

/**
 * Shared problem reading experience for the Practice Arena and Daily Quest.
 * Hints unlock one at a time. The reference solution appears only after an explicit confirmation.
 */
export function ProblemBody({ problem, allowSolution = true, onSolutionRevealed }: ProblemBodyProps) {
  const [revealedHints, setRevealedHints] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [solutionRevealed, setSolutionRevealed] = useState(false)

  const solutionLanguages = LANGUAGES.filter((language) => Boolean(problem.solutionCode[language.id]))
  const [solutionLanguage, setSolutionLanguage] = useState<Language>(() => {
    const preferred = solutionLanguages.find((language) => language.id === 'python')
    return preferred?.id ?? solutionLanguages[0]?.id ?? 'python'
  })

  const solutionCode = problem.solutionCode[solutionLanguage] ?? ''
  const solutionLanguageLabel = LANGUAGES.find((language) => language.id === solutionLanguage)?.label ?? 'Python'

  const revealSolution = () => {
    setSolutionRevealed(true)
    setConfirmOpen(false)
    onSolutionRevealed?.()
  }

  return (
    <div className="space-y-7">
      {/* Statement */}
      <section aria-label="Problem statement">
        <div className="space-y-3.5">
          {problem.statement.map((paragraph, index) => (
            <p key={index} className="text-sm leading-7 text-gray-300">
              <InlineText text={paragraph} />
            </p>
          ))}
        </div>
      </section>

      {/* Constraints */}
      <section aria-labelledby="constraints-heading">
        <h3 id="constraints-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
          Constraints
        </h3>
        <ul className="mt-3 space-y-2">
          {problem.constraints.map((constraint) => (
            <li key={constraint} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-400">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-soft" aria-hidden="true" />
              <span>
                <InlineText text={constraint} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Examples */}
      <section aria-labelledby="examples-heading">
        <h3 id="examples-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
          Examples
        </h3>
        <div className="mt-3 space-y-3">
          {problem.examples.map((example, index) => (
            <div key={example.input} className="rounded-xl border border-white/[0.07] bg-ink-900/60 p-4">
              <p className="text-xs font-semibold text-gray-300">Example {index + 1}</p>
              <dl className="mt-3 space-y-2.5">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Input</dt>
                  <dd className="mt-1 break-words font-mono text-xs leading-relaxed text-gray-200">{example.input}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Output</dt>
                  <dd className="mt-1 break-words font-mono text-xs leading-relaxed text-mint-soft">{example.output}</dd>
                </div>
                {example.explanation ? (
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Explanation</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-gray-400">{example.explanation}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Progressive hints */}
      <section aria-labelledby="hints-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="hints-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Lightbulb className="h-4 w-4 text-amber-soft" aria-hidden="true" />
            Progressive hints
          </h3>
          <span className="font-mono text-[11px] text-gray-500">
            {revealedHints} / {problem.hints.length} opened
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {problem.hints.map((hint, index) => {
            const revealed = index < revealedHints
            const isNext = index === revealedHints

            if (revealed) {
              return (
                <div key={hint.level} className="rounded-xl border border-amber/20 bg-amber/[0.05] p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.06em] text-amber-soft">
                        Hint {hint.level} · {hint.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-gray-300">{hint.body}</p>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <button
                key={hint.level}
                type="button"
                disabled={!isNext}
                onClick={() => setRevealedHints(index + 1)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition',
                  isNext
                    ? 'border-amber/25 bg-amber/[0.04] text-gray-200 hover:border-amber/45 hover:bg-amber/[0.08]'
                    : 'cursor-not-allowed border-white/[0.05] bg-ink-900/30 text-gray-600',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {isNext ? (
                    <Lightbulb className="h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
                  ) : (
                    <LockKeyhole className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    Hint {hint.level} · {HINT_LABELS[hint.level]}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em]">{isNext ? 'Reveal' : 'Locked'}</span>
              </button>
            )
          })}
        </div>

        <p className="mt-2.5 text-[11px] leading-relaxed text-gray-500">
          Hints open one at a time. Asking for a nudge is a healthy part of practice — ThinkTrace records it so your independence signal
          stays honest.
        </p>

        {/* Reference solution: explicit request only */}
        {allowSolution && solutionLanguages.length > 0 ? (
          <div className="mt-5">
            {solutionRevealed ? (
              <div className="rounded-2xl border border-amber/20 bg-amber/[0.04] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-soft">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Reference solution revealed
                  </p>
                  <DemoBadge />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-400">
                  You asked to see the full approach. Compare it with your own idea before you move on — the difference is where the
                  learning lives.
                </p>

                <h4 className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Approach</h4>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-gray-300">
                  {problem.solutionApproach.map((step) => (
                    <li key={step}>
                      <InlineText text={step} />
                    </li>
                  ))}
                </ol>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">
                    Reference code · {solutionLanguageLabel}
                  </h4>
                  <label htmlFor={`solution-language-${problem.id}`} className="sr-only">
                    Reference solution language
                  </label>
                  <select
                    id={`solution-language-${problem.id}`}
                    value={solutionLanguage}
                    onChange={(event) => setSolutionLanguage(event.target.value as Language)}
                    className="rounded-lg border border-white/10 bg-ink-900 px-2.5 py-1.5 font-mono text-[11px] text-gray-200 focus:border-accent-soft focus:outline-none"
                  >
                    {solutionLanguages.map((language) => (
                      <option key={language.id} value={language.id}>
                        {language.label}
                      </option>
                    ))}
                  </select>
                </div>
                <pre className="mt-2.5 overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-950 p-4 font-mono text-xs leading-6 text-gray-200">
                  <code>{solutionCode}</code>
                </pre>
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.07] bg-ink-900/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-medium text-gray-300">Still stuck after the hints?</p>
                      <p className="mt-1 text-xs leading-relaxed text-gray-500">
                        The full walkthrough is here when you ask for it. It will not open on its own.
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setConfirmOpen(true)} className="btn-secondary shrink-0 text-xs">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Show reference solution
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </section>

      {/* Related concepts */}
      <section aria-labelledby="concepts-heading">
        <h3 id="concepts-heading" className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
          Related concepts
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {problem.concepts.map((concept) => (
            <div key={concept.name} className="rounded-xl border border-white/[0.07] bg-ink-900/50 p-3.5">
              <p className="text-xs font-semibold text-accent-soft">{concept.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-gray-400">{concept.note}</p>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Reveal the reference solution?"
        description="This shows the full approach and code for this problem. It is a normal thing to do when you are truly stuck, but it will not be counted as an independent solve in the demo."
        confirmLabel="Reveal solution"
        cancelLabel="Keep trying"
        tone="primary"
        onConfirm={revealSolution}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
