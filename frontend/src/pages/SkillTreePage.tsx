import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, Info, LockKeyhole, Network, Sparkles } from 'lucide-react'
import { skillService } from '../api/skills'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { SkillTree } from '../components/SkillTree'
import { ErrorState, LoadingState } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { SkillNode } from '../types'
import { cn } from '../utils/cn'
import { SKILL_STATE_META, SKILL_STATE_ORDER } from '../utils/skills'

function getStateReason(node: SkillNode, prerequisites: SkillNode[]): string {
  const unmet = prerequisites.filter((item) => item.state !== 'mastered')

  switch (node.state) {
    case 'suggested-next': {
      const ready = prerequisites.filter((item) => item.state === 'mastered').map((item) => item.name)
      return ready.length > 0
        ? `Suggested next because ${ready.join(' and ')} ${ready.length === 1 ? 'is' : 'are'} solid, and recent practice points here as the closest useful challenge.`
        : 'Suggested next because it follows naturally from your current practice.'
    }
    case 'mastered':
      return 'Mastered. You have shown that you can explain and use this idea in practice — not just finish one problem.'
    case 'learning':
      return 'In progress. You have started this topic. Keep practising until you can explain the key idea without notes.'
    case 'available':
      return `Available. ${prerequisites.length === 0 ? 'It has no prerequisites' : 'Its prerequisites are ready'}, so you can open it whenever you are curious. There is no required order.`
    case 'locked':
      return `Locked until ${unmet.map((item) => item.name).join(' and ') || 'its prerequisites'} ${unmet.length === 1 ? 'reaches' : 'reach'} mastered. The lock protects a prerequisite, not a fixed syllabus order.`
    default:
      return ''
  }
}

export function SkillTreePage() {
  useDocumentTitle('Skill Tree')
  const [nodes, setNodes] = useState<SkillNode[] | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTree = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const list = await skillService.getSkillTree()
      setNodes(list)
      setSelectedId((current) => {
        if (current && list.some((node) => node.id === current)) return current
        return list.find((node) => node.state === 'suggested-next')?.id ?? list[0]?.id ?? null
      })
    } catch {
      setError('The demo skill map could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTree()
  }, [loadTree])

  const header = (
    <PageHeader
      eyebrow="Skill Tree"
      title="Your map of what connects to what."
      description="Seventeen topics, five honest states, and prerequisite lines. “Suggested next” is a recommendation, not a gate; unrelated topics stay open."
      badges={<DemoBadge />}
      actions={
        <Link to="/assessment" className="btn-secondary">
          Retake starting assessment
        </Link>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <LoadingState label="Drawing the prerequisite map…" className="min-h-[420px]" />
          <LoadingState label="Checking node states…" className="min-h-[420px]" />
        </div>
      </div>
    )
  }

  if (error || !nodes || nodes.length === 0) {
    return (
      <div className="space-y-6">
        {header}
        <ErrorState title="Skill map did not load" message={error ?? 'No skill nodes are available.'} onRetry={() => void loadTree()} />
      </div>
    )
  }

  const selected = nodes.find((node) => node.id === selectedId) ?? nodes[0]
  const selectedMeta = SKILL_STATE_META[selected.state]
  const prerequisites = selected.prerequisites
    .map((id) => nodes.find((node) => node.id === id))
    .filter((node): node is SkillNode => Boolean(node))
  const unlocks = nodes.filter((node) => node.prerequisites.includes(selected.id))
  const unmet = prerequisites.filter((node) => node.state !== 'mastered')
  const counts = SKILL_STATE_ORDER.map((state) => ({
    state,
    meta: SKILL_STATE_META[state],
    count: nodes.filter((node) => node.state === state).length,
  }))

  return (
    <div className="space-y-6">
      {header}

      {/* Legend + counts */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2" aria-label="Skill state legend and counts">
        {counts.map(({ state, meta, count }) => (
          <span key={state} className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium', meta.pill)}>
            <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} aria-hidden="true" />
            {meta.label}
            <span className="font-mono text-[10px] opacity-70">{count}</span>
          </span>
        ))}
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] text-gray-500 lg:inline-flex">
          <Network className="h-3.5 w-3.5" aria-hidden="true" />
          Lines show prerequisites. Dashed lines lead to locked nodes.
        </span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Tree */}
        <section className="min-w-0" aria-label="Interactive skill map">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-white">Prerequisite map</h2>
            <p className="text-[11px] text-gray-500">Select any node to inspect it. Scroll sideways on smaller screens.</p>
          </div>
          <SkillTree nodes={nodes} selectedId={selected.id} onSelect={setSelectedId} />
          <p className="mt-3 text-xs leading-relaxed text-gray-500">
            Prerequisite lines come from each topic’s requirements. A topic is never locked just because it appears later in a list.
          </p>
        </section>

        {/* Detail panel */}
        <aside className="surface-card p-5 xl:sticky xl:top-20" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">{selected.category}</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white">{selected.name}</h2>
            </div>
            <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium', selectedMeta.pill)}>
              <span className={cn('h-1.5 w-1.5 rounded-full', selectedMeta.dot)} aria-hidden="true" />
              {selectedMeta.label}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-gray-400">{selected.description}</p>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-gray-300">Mastery signal</span>
              <span className="font-mono text-gray-500">{selected.mastery} / 100</span>
            </div>
            <ProgressBar
              value={selected.mastery}
              tone={selected.state === 'mastered' ? 'mint' : selected.state === 'suggested-next' ? 'amber' : selected.state === 'learning' ? 'accent' : 'gray'}
              label={`${selected.name} mastery signal`}
            />
            <p className="mt-1.5 text-[11px] leading-relaxed text-gray-600">One of five separate signals, never combined into a total score.</p>
          </div>

          <div className="mt-5 rounded-xl border border-accent/15 bg-accent/[0.05] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-soft">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              Why this state?
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-300">{getStateReason(selected, prerequisites)}</p>
          </div>

          <div className="mt-5">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Prerequisites</h3>
            {prerequisites.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-gray-400">No prerequisites. This topic is open from day one.</p>
            ) : (
              <ul className="mt-2 flex flex-wrap gap-2">
                {prerequisites.map((item) => {
                  const meta = SKILL_STATE_META[item.state]
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-gray-200 transition hover:border-accent/35 hover:bg-accent/10"
                      >
                        {item.name}
                        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} aria-hidden="true" />
                        <span className="text-gray-500">{meta.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {unlocks.length > 0 ? (
            <div className="mt-5">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">Helps unlock</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {unlocks.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-gray-300 transition hover:border-accent/35 hover:text-white"
                    >
                      {item.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-6 border-t border-white/[0.06] pt-5">
            {selected.state === 'locked' ? (
              <>
                <button type="button" disabled className="btn-secondary w-full cursor-not-allowed">
                  <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                  Locked for now
                </button>
                <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-500">
                  {unmet.length > 0 ? `Start with ${unmet.map((item) => item.name).join(' or ')} first.` : 'A prerequisite is still forming.'}
                </p>
              </>
            ) : (
              <>
                <Link
                  to={selected.practiceSlug ? `/practice?problem=${selected.practiceSlug}` : '/practice'}
                  className="btn-primary w-full"
                >
                  {selected.practiceSlug ? 'Practice a related problem' : 'Explore in Practice Arena'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-500">
                  {selected.state === 'suggested-next'
                    ? 'Recommended, not required. You can still choose another open topic.'
                    : 'Opens in the Practice Arena with demo problems.'}
                </p>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Rule explainers */}
      <section className="grid gap-4 lg:grid-cols-3" aria-label="How the skill map works">
        {[
          {
            icon: Network,
            title: 'Unlocks follow mastery',
            text: 'A locked topic lists the exact prerequisites that are still forming. Nothing is hidden behind a fixed lesson order.',
          },
          {
            icon: Sparkles,
            title: 'Suggested next is a nudge',
            text: 'The amber node is the closest useful challenge right now. It changes as your practice and reflections change.',
          },
          {
            icon: BookOpenCheck,
            title: 'Mastery is more than solving',
            text: 'A mastered topic means you can explain the idea and choose it at the right moment — not that you finished a checklist.',
          },
        ].map((item) => (
          <article key={item.title} className="surface-card p-5">
            <item.icon className="h-4 w-4 text-accent-soft" aria-hidden="true" />
            <h2 className="mt-3 font-display text-sm font-semibold text-white">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.text}</p>
          </article>
        ))}
      </section>
    </div>
  )
}
