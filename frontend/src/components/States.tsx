import type { LucideIcon } from 'lucide-react'
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'
import { cn } from '../utils/cn'

export function LoadingState({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        'surface-muted flex min-h-[180px] flex-col items-center justify-center gap-3 px-6 py-12 text-center',
        className,
      )}
    >
      <Loader2 className="h-5 w-5 animate-spin text-accent-soft" aria-hidden="true" />
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title = 'Something went off track',
  message,
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-coral/20 bg-coral/[0.05] px-6 py-10 text-center',
        className,
      )}
    >
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-coral/25 bg-coral/10 text-coral">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="font-display text-base font-semibold text-white">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-gray-400">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'surface-muted flex min-h-[180px] flex-col items-center justify-center px-6 py-10 text-center',
        className,
      )}
    >
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-gray-400">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="font-display text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-gray-400">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function LoadingScreen({ label = 'Loading your workspace…' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-900 px-6 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10">
        <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
          <path
            d="M11 8.5 4.5 16 11 23.5M21 8.5 27.5 16 21 23.5"
            stroke="#A5B4FC"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="2.6" fill="#22C55E" />
        </svg>
      </div>
      <div role="status" className="flex items-center gap-2 text-sm text-gray-400">
        <Loader2 className="h-4 w-4 animate-spin text-accent-soft" aria-hidden="true" />
        {label}
      </div>
    </div>
  )
}
