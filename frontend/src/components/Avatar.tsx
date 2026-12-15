import { cn } from '../utils/cn'

export type AvatarTone = 'indigo' | 'mint' | 'amber' | 'rose' | 'sky' | 'slate'

const TONES: Record<AvatarTone, string> = {
  indigo: 'border-accent/30 bg-accent/15 text-accent-soft',
  mint: 'border-mint/30 bg-mint/10 text-mint-soft',
  amber: 'border-amber/30 bg-amber/10 text-amber-soft',
  rose: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  sky: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  slate: 'border-white/10 bg-white/[0.06] text-gray-200',
}

const SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'DT'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

interface AvatarProps {
  name: string
  tone?: AvatarTone
  size?: keyof typeof SIZES
  className?: string
}

export function Avatar({ name, tone = 'indigo', size = 'md', className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={`${name} avatar`}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-2xl border font-display font-semibold',
        TONES[tone],
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
