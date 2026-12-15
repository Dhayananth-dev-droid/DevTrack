import { useId, useState } from 'react'
import {
  Code2,
  FlaskConical,
  ListChecks,
  LockKeyhole,
  Play,
  RotateCcw,
  Send,
  Terminal,
  TriangleAlert,
} from 'lucide-react'
import { CodeEditor } from './CodeEditor'
import { ConfirmDialog } from './ConfirmDialog'
import { DemoBadge } from './DemoBadge'
import { LANGUAGES } from '../constants/languages'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useCodeWorkspace } from '../hooks/useCodeWorkspace'
import type { Language, Problem } from '../types'
import { cn } from '../utils/cn'

type OutputTab = 'console' | 'tests' | 'errors'

const TABS: { id: OutputTab; label: string; icon: typeof Terminal }[] = [
  { id: 'console', label: 'Console', icon: Terminal },
  { id: 'tests', label: 'Test results', icon: ListChecks },
  { id: 'errors', label: 'Errors', icon: TriangleAlert },
]

interface CodeWorkbenchProps {
  problem: Problem
  editorHeight?: number
}

/**
 * Shared code workspace for demo practice. Code execution is intentionally disabled:
 * Judge0 CE is not connected yet, so there is no fake compiler and no invented output.
 */
export function CodeWorkbench({ problem, editorHeight = 360 }: CodeWorkbenchProps) {
  const { user } = useAuth()
  const toast = useToast()
  const ids = useId()
  const [resetOpen, setResetOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<OutputTab>('console')

  const { language, code, changeCode, selectLanguage, resetCode } = useCodeWorkspace(problem, user?.id ?? null)

  const handleReset = () => {
    resetCode()
    setResetOpen(false)
    toast.info('Starter code restored', 'The draft for this language was reset. Other languages keep their own drafts.')
  }

  return (
    <div className="surface-card overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Code2 className="h-4 w-4 text-accent-soft" aria-hidden="true" />
          <span className="font-display text-sm font-semibold text-white">Code workspace</span>
          <DemoBadge label="Demo mode" />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={`${ids}-language`} className="text-[11px] text-gray-500">
            Language
          </label>
          <select
            id={`${ids}-language`}
            value={language.id}
            onChange={(event) => selectLanguage(event.target.value as Language)}
            className="rounded-lg border border-white/10 bg-ink-900 px-2.5 py-2 font-mono text-xs text-gray-200 transition focus:border-accent-soft focus:outline-none focus:ring-2 focus:ring-accent/20"
          >
            {LANGUAGES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.06] bg-ink-900/50 px-4 py-2.5 sm:px-5">
        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-gray-500">
          <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Run and Submit are disabled. Judge0 CE is not connected yet, so no code runs here.
        </p>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setResetOpen(true)} className="btn-ghost px-2.5 py-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            disabled
            title="Run is unavailable in demo mode. Code execution will use Judge0 CE later."
            className="btn-secondary cursor-not-allowed px-2.5 py-1.5 text-xs opacity-55"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run
          </button>
          <button
            type="button"
            disabled
            title="Submit is unavailable in demo mode. Code execution will use Judge0 CE later."
            className="btn-primary cursor-not-allowed px-2.5 py-1.5 text-xs opacity-55"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Submit
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="border-b border-white/[0.06] bg-ink-900">
        <CodeEditor
          value={code}
          onChange={changeCode}
          language={language}
          height={editorHeight}
          ariaLabel={`${language.label} code editor for ${problem.title}`}
        />
      </div>

      {/* Output panel */}
      <div className="px-4 pb-4 pt-3 sm:px-5 sm:pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Execution output"
            className="flex items-center gap-0.5 rounded-lg border border-white/[0.06] bg-ink-900/60 p-1"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  id={`${ids}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`${ids}-panel`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition',
                    selected ? 'bg-white/[0.08] text-white' : 'text-gray-500 hover:text-gray-300',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              )
            })}
          </div>

          <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <dt>Status</dt>
              <dd className="text-gray-300">Not run</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt>Time</dt>
              <dd className="text-gray-300">—</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <dt>Memory</dt>
              <dd className="text-gray-300">—</dd>
            </div>
          </dl>
        </div>

        <div
          id={`${ids}-panel`}
          role="tabpanel"
          aria-labelledby={`${ids}-tab-${activeTab}`}
          className="mt-3 min-h-[132px] rounded-xl border border-white/[0.06] bg-ink-950/70 p-4"
        >
          {activeTab === 'console' ? (
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] font-mono text-xs text-gray-500">
                &gt;_
              </span>
              <div>
                <p className="text-sm font-medium text-gray-200">Nothing has run yet.</p>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-gray-500">
                  This is a demo workspace. Code execution is off until Judge0 CE is connected, so the console stays empty and Run and
                  Submit remain disabled. Nothing here pretends to compile or test your code.
                </p>
              </div>
            </div>
          ) : null}

          {activeTab === 'tests' ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-gray-200">Sample test cases</p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-gray-500">
                  <FlaskConical className="h-3 w-3" aria-hidden="true" />
                  Not executed
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {problem.testCases.map((testCase) => (
                  <div key={testCase.id} className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-gray-200">{testCase.label}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-gray-500">Expected shown · not run</span>
                    </div>
                    <dl className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Input</dt>
                        <dd className="mt-1 break-words font-mono text-[11px] leading-relaxed text-gray-300">{testCase.input}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Expected output</dt>
                        <dd className="mt-1 break-words font-mono text-[11px] leading-relaxed text-mint-soft">{testCase.expected}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-gray-500">
                These are the expected outputs. No pass or fail result is shown because your code has not been executed.
              </p>
            </div>
          ) : null}

          {activeTab === 'errors' ? (
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-gray-500">
                <TriangleAlert className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-gray-200">No compile or runtime errors to show.</p>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-gray-500">
                  When Judge0 CE is connected, compiler messages, runtime errors, and failing test differences will appear here. Until
                  then, DevTrack does not invent execution results.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset this language’s code?"
        description="This replaces your current code with the starter template for the selected language. Drafts for the other languages are not changed."
        confirmLabel="Reset code"
        cancelLabel="Keep my code"
        tone="danger"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  )
}
