import {
  Compass,
  Flag,
  Flame,
  Layers,
  Repeat,
  RotateCcw,
  Shield,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { BadgeIcon } from '../types'
import { cn } from '../utils/cn'

const ICONS: Record<BadgeIcon, LucideIcon> = {
  flag: Flag,
  compass: Compass,
  layers: Layers,
  repeat: Repeat,
  shield: Shield,
  zap: Zap,
  flame: Flame,
  'rotate-ccw': RotateCcw,
}

interface BadgeMedalProps {
  icon: BadgeIcon
  earned: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-11 w-11 rounded-xl',
  lg: 'h-14 w-14 rounded-2xl',
}

const ICON_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
}

export function BadgeMedal({ icon, earned, size = 'md', className }: BadgeMedalProps) {
  const Icon = ICONS[icon]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center border',
        SIZES[size],
        earned
          ? 'border-amber/30 bg-gradient-to-br from-amber/20 to-amber/[0.04] text-amber-soft shadow-[0_0_24px_-10px_rgba(245,158,11,0.55)]'
          : 'border-white/[0.07] bg-white/[0.025] text-gray-600',
        className,
      )}
      aria-hidden="true"
    >
      <Icon className={ICON_SIZES[size]} />
    </span>
  )
}
