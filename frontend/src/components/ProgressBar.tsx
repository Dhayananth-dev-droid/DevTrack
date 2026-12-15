import { cn } from '../utils/cn'

type Tone = 'accent' | 'mint' | 'amber' | 'coral' | 'sky' | 'rose' | 'gray'

const FILL: Record<Tone, string> = {
  accent: 'bg-accent',
  mint: 'bg-mint',
  amber: 'bg-amber',
  coral: 'bg-coral',
  sky: 'bg-sky-400',
  rose: 'bg-rose-400',
  gray: 'bg-gray-500',
}

const SIZES = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-2.5',
}

interface ProgressBarProps {
  value: number
  max?: number
  tone?: Tone
  size?: keyof typeof SIZES
  label?: string
  className?: string
}

export function ProgressBar({ value, max = 100, tone = 'accent', size = 'sm', label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(Math.min(max, Math.max(0, value)))}
      className={cn('w-full overflow-hidden rounded-full bg-white/[0.07]', SIZES[size], className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', FILL[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
