import { useMemo } from 'react'
import type { SkillNode } from '../types'
import { cn } from '../utils/cn'
import { SKILL_STATE_META } from '../utils/skills'

const NODE_WIDTH = 170
const NODE_HEIGHT = 64
const CANVAS_WIDTH = 1100
const CANVAS_HEIGHT = 396

interface SkillTreeProps {
  nodes: SkillNode[]
  selectedId: string | null
  onSelect: (id: string) => void
  className?: string
}

interface TreeEdge {
  key: string
  from: SkillNode
  to: SkillNode
}

function edgePath(from: SkillNode, to: SkillNode): string {
  // Same-column prerequisites connect vertically.
  if (Math.abs(to.x - from.x) < 1) {
    const x = from.x + NODE_WIDTH / 2
    const goingDown = to.y > from.y
    const startY = goingDown ? from.y + NODE_HEIGHT : from.y
    const endY = goingDown ? to.y : to.y + NODE_HEIGHT
    const midY = (startY + endY) / 2
    return `M ${x} ${startY} C ${x} ${midY}, ${x} ${midY}, ${x} ${endY}`
  }

  const goingRight = to.x > from.x
  const startX = goingRight ? from.x + NODE_WIDTH : from.x
  const endX = goingRight ? to.x : to.x + NODE_WIDTH
  const startY = from.y + NODE_HEIGHT / 2
  const endY = to.y + NODE_HEIGHT / 2
  const bend = Math.max(36, Math.abs(endX - startX) * 0.5)
  return `M ${startX} ${startY} C ${startX + (goingRight ? bend : -bend)} ${startY}, ${endX + (goingRight ? -bend : bend)} ${endY}, ${endX} ${endY}`
}

/**
 * Accessible interactive skill map. Nodes are real buttons laid over an SVG layer of
 * prerequisite curves. The map scrolls horizontally on narrow screens instead of shrinking.
 */
export function SkillTree({ nodes, selectedId, onSelect, className }: SkillTreeProps) {
  const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes])

  const edges = useMemo<TreeEdge[]>(() => {
    const list: TreeEdge[] = []
    nodes.forEach((node) => {
      node.prerequisites.forEach((prerequisiteId) => {
        const from = byId.get(prerequisiteId)
        if (from) list.push({ key: `${from.id}->${node.id}`, from, to: node })
      })
    })
    return list
  }, [nodes, byId])

  const isHighlighted = (edge: TreeEdge) => Boolean(selectedId && (edge.from.id === selectedId || edge.to.id === selectedId))

  const renderEdge = (edge: TreeEdge) => {
    const highlighted = isHighlighted(edge)
    const dashed = edge.to.state === 'locked'
    return (
      <path
        key={edge.key}
        d={edgePath(edge.from, edge.to)}
        fill="none"
        stroke={highlighted ? '#818CF8' : dashed ? 'rgba(100,116,139,0.24)' : 'rgba(100,116,139,0.42)'}
        strokeWidth={highlighted ? 2.2 : 1.5}
        strokeDasharray={dashed ? '5 6' : undefined}
        strokeLinecap="round"
      />
    )
  }

  return (
    <div className={cn('overflow-x-auto rounded-2xl border border-white/[0.06] bg-ink-900/70', className)}>
      <div className="relative" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
        <svg
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {edges.filter((edge) => !isHighlighted(edge)).map(renderEdge)}
          {edges.filter(isHighlighted).map(renderEdge)}
        </svg>

        {nodes.map((node) => {
          const meta = SKILL_STATE_META[node.state]
          const selected = node.id === selectedId
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              aria-pressed={selected}
              style={{ left: node.x, top: node.y, width: NODE_WIDTH, height: NODE_HEIGHT }}
              className={cn(
                'absolute z-10 flex flex-col items-start justify-center rounded-2xl border px-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-white/25',
                meta.node,
                selected && 'z-20 ring-2 ring-accent-soft ring-offset-2 ring-offset-ink-900',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className={cn('font-display text-xs font-semibold leading-tight', meta.text)}>{node.name}</span>
                <span
                  className={cn(
                    'h-2 w-2 shrink-0 rounded-full',
                    meta.dot,
                    node.state === 'suggested-next' && 'animate-pulse-soft',
                  )}
                  aria-hidden="true"
                />
              </span>
              <span className={cn('mt-1.5 text-[10.5px] font-medium leading-none', meta.subtext)}>{meta.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
