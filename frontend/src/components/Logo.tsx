import { Link } from 'react-router-dom'
import { cn } from '../utils/cn'

interface LogoProps {
  to?: string
  compact?: boolean
  className?: string
  onClick?: () => void
}

export function Logo({ to = '/', compact = false, className, onClick }: LogoProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="DevTrack home"
      className={cn('inline-flex items-center gap-2.5 rounded-xl', className)}
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-accent/30 bg-accent/10">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M11 8.5 4.5 16 11 23.5M21 8.5 27.5 16 21 23.5"
            stroke="#A5B4FC"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="2.6" fill="#22C55E" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-ink-900 bg-mint" aria-hidden="true" />
      </span>
      {!compact ? (
        <span className="font-display text-[1.08rem] font-bold tracking-tight text-white">
          Dev<span className="text-accent-soft">Track</span>
        </span>
      ) : null}
    </Link>
  )
}
