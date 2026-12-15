import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Info, Send, Sparkles, X } from 'lucide-react'
import { assistantService, type AssistantScript } from '../api/assistant'
import { DemoBadge } from './DemoBadge'
import { cn } from '../utils/cn'

interface Message {
  id: string
  role: 'guide' | 'learner'
  text: string
}

interface LearningAssistantProps {
  open: boolean
  onClose: () => void
  problemSlug: string
  problemTitle: string
  contextLabel?: string
}

/**
 * Scripted demo guide. It asks questions and offers nudges. It never hands over a full solution,
 * and it does not claim to be a live AI model.
 */
export function LearningAssistant({
  open,
  onClose,
  problemSlug,
  problemTitle,
  contextLabel = 'Practice Arena',
}: LearningAssistantProps) {
  const titleId = useId()
  const [script, setScript] = useState<AssistantScript>(() => assistantService.getScript(problemSlug))
  const [messages, setMessages] = useState<Message[]>([])
  const [guideIndex, setGuideIndex] = useState(0)
  const [input, setInput] = useState('')
  const [isReplying, setIsReplying] = useState(false)
  const timers = useRef<number[]>([])
  const counter = useRef(0)
  const messagesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const guides = useMemo(() => script.guides, [script.guides])

  useEffect(() => {
    setScript(assistantService.getScript(problemSlug))
  }, [problemSlug])

  // Reset the scripted conversation each time the panel opens.
  useEffect(() => {
    if (!open) return
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
    setMessages([{ id: 'opening', role: 'guide', text: script.opening }])
    setGuideIndex(0)
    setInput('')
    setIsReplying(false)
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180)
    return () => window.clearTimeout(focusTimer)
  }, [open, script.opening])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open) return
    const node = messagesRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, isReplying, open])

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  const nextId = (role: Message['role']) => {
    counter.current += 1
    return `${role}-${counter.current}`
  }

  const queueGuideReply = (learnerText: string, reply: string, advance: boolean) => {
    if (isReplying) return
    setIsReplying(true)
    setMessages((previous) => [...previous, { id: nextId('learner'), role: 'learner', text: learnerText }])
    const timer = window.setTimeout(() => {
      setMessages((previous) => [...previous, { id: nextId('guide'), role: 'guide', text: reply }])
      setIsReplying(false)
      if (advance && guides.length > 0) setGuideIndex((index) => (index + 1) % guides.length)
    }, 520)
    timers.current.push(timer)
  }

  const handleQuickPrompt = (index: number) => {
    const guide = guides[index]
    if (!guide) return
    queueGuideReply(guide.trigger, guide.reply, false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = input.trim()
    if (!text || isReplying) return
    setInput('')
    const fallback = guides[guideIndex % Math.max(guides.length, 1)]
    const reply = fallback ? `${script.followUp}\n\nOne question to keep close: ${fallback.reply}` : script.followUp
    queueGuideReply(text, reply, true)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-ink-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close learning guide"
        tabIndex={-1}
      />

      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in-right flex-col border-l border-white/10 bg-ink-850 shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-soft">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id={titleId} className="font-display text-base font-semibold text-white">
                  Learning guide
                </h2>
                <DemoBadge kind="prototype" label="Demo guide" />
              </div>
              <p className="mt-0.5 truncate text-xs text-gray-500">
                {contextLabel} · {problemTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/[0.07] hover:text-white"
            aria-label="Close learning guide"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Honest demo note */}
        <div className="mx-4 mt-4 flex shrink-0 items-start gap-2.5 rounded-xl border border-amber/20 bg-amber/[0.05] px-3.5 py-3 text-[11px] leading-relaxed text-gray-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-soft" aria-hidden="true" />
          <p>
            Scripted demo responses, not a live AI model. This guide asks questions and gives progressive nudges. It will not hand you a
            full solution.
          </p>
        </div>

        {/* Messages */}
        <div ref={messagesRef} className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
          {messages.map((message) =>
            message.role === 'guide' ? (
              <div key={message.id} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent-soft">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-white/[0.07] bg-ink-750 px-3.5 py-3 text-sm leading-relaxed text-gray-200 whitespace-pre-line">
                  {message.text}
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-md border border-accent/25 bg-accent/[0.12] px-3.5 py-3 text-sm leading-relaxed text-gray-100">
                  {message.text}
                </div>
              </div>
            ),
          )}

          {isReplying ? (
            <div className="flex items-start gap-2.5" role="status">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent-soft">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md border border-white/[0.07] bg-ink-750 px-4 py-3">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent-soft"
                    style={{ animationDelay: `${dot * 160}ms` }}
                    aria-hidden="true"
                  />
                ))}
                <span className="sr-only">Learning guide is thinking</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Quick prompts + input */}
        <div className="shrink-0 border-t border-white/[0.07] bg-ink-900/60 px-4 pb-4 pt-3.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Ask for a nudge</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {guides.map((guide, index) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => handleQuickPrompt(index)}
                disabled={isReplying}
                className={cn(
                  'rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-gray-300 transition hover:border-accent/30 hover:bg-accent/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50',
                  index === guideIndex && 'border-accent/30 bg-accent/10 text-accent-soft',
                )}
              >
                {guide.trigger}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
            <label htmlFor={`${titleId}-input`} className="sr-only">
              Describe what you tried or what confuses you
            </label>
            <input
              ref={inputRef}
              id={`${titleId}-input`}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Describe what you tried so far…"
              maxLength={280}
              className="field-input py-2.5 text-sm"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!input.trim() || isReplying}
              className="btn-primary h-[42px] w-[42px] shrink-0 px-0"
              aria-label="Send message to the learning guide"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
          <p className="mt-2 text-[10px] leading-relaxed text-gray-600">
            Scripted demo. Reopening this panel starts the conversation again.
          </p>
        </div>
      </aside>
    </div>
  )
}
