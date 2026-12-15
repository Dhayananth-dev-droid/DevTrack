import { Clock3, Construction, FlaskConical } from 'lucide-react'
import { cn } from '../utils/cn'

type BadgeKind = 'demo' | 'prototype' | 'soon'

interface DemoBadgeProps {
  kind?: BadgeKind
  label?: string
  className?: string
}

const CONFIG: Record<BadgeKind, { label: string; icon: typeof FlaskConical; classes: string }> = {
  demo: {
    label: 'Demo data',
    icon: FlaskConical,
    classes: 'border-amber/30 bg-amber/10 text-amber-soft',
  },
  prototype: {
    label: 'Prototype',
    icon: Construction,
    classes: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  },
  soon: {
    label: 'Coming soon',
    icon: Clock3,
    classes: 'border-white/10 bg-white/[0.05] text-gray-300',
  },
}

export function DemoBadge({ kind = 'demo', label, className }: DemoBadgeProps) {
  const config = CONFIG[kind]
  const Icon = config.icon
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]',
        config.classes,
        className,
      )}
      title={
        kind === 'demo'
          ? 'Sample data. This screen is not reading from PostgreSQL.'
          : kind === 'prototype'
            ? 'Prototype interface. Actions are local to this browser.'
            : 'This feature is not connected yet.'
      }
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label ?? config.label}
    </span>
  )
}
