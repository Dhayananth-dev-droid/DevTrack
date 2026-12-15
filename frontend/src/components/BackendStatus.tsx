import { RefreshCw } from 'lucide-react'
import { isApiConfigured } from '../api/client'
import { useBackendStatus } from '../hooks/useBackendStatus'
import type { BackendServiceState } from '../types'
import { cn } from '../utils/cn'

interface BackendStatusProps {
  variant?: 'full' | 'compact'
  className?: string
}

const DOT: Record<BackendServiceState, string> = {
  checking: 'bg-gray-400 animate-pulse',
  online: 'bg-mint',
  offline: 'bg-coral',
}

const LABEL: Record<BackendServiceState, string> = {
  checking: 'Checking',
  online: 'Online',
  offline: 'Offline',
}

export function BackendStatus({ variant = 'full', className }: BackendStatusProps) {
  const { status, isRefreshing, refresh } = useBackendStatus()

  const summary = !isApiConfigured
    ? 'Backend URL missing'
    : status.api === 'checking'
      ? 'Checking backend'
      : status.api === 'online' && status.database === 'online'
        ? 'Backend online'
        : status.api === 'online'
          ? 'API online · DB offline'
          : 'Backend offline'

  if (variant === 'compact') {
    const tone =
      status.api === 'online' && status.database === 'online'
        ? 'text-mint-soft'
        : status.api === 'checking'
          ? 'text-gray-400'
          : 'text-amber-soft'
    return (
      <span
        className={cn('inline-flex items-center gap-2 text-[11px] font-medium', tone, className)}
        title={
          isApiConfigured
            ? `FastAPI: ${LABEL[status.api]} · PostgreSQL: ${LABEL[status.database]}`
            : 'Set VITE_API_BASE_URL to connect the backend.'
        }
      >
        <span className={cn('h-1.5 w-1.5 rounded-full', DOT[status.api === 'checking' ? 'checking' : status.api])} aria-hidden="true" />
        <span className="truncate">{summary}</span>
      </span>
    )
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-white/[0.07] bg-ink-900/60 px-3.5 py-3',
        className,
      )}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-gray-200">Backend status</p>
        <button
          type="button"
          onClick={refresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-gray-400 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
          aria-label="Recheck backend status"
        >
          <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin')} aria-hidden="true" />
          Recheck
        </button>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="inline-flex items-center gap-2 text-xs text-gray-300">
          <span className={cn('h-2 w-2 rounded-full', DOT[status.api])} aria-hidden="true" />
          FastAPI <span className="text-gray-500">{LABEL[status.api]}</span>
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-gray-300">
          <span className={cn('h-2 w-2 rounded-full', DOT[status.database])} aria-hidden="true" />
          PostgreSQL <span className="text-gray-500">{LABEL[status.database]}</span>
        </span>
      </div>
      {!isApiConfigured ? (
        <p className="mt-2 text-[11px] leading-relaxed text-amber-soft/90">
          VITE_API_BASE_URL is not set. Sign in and registration need the backend URL.
        </p>
      ) : null}
    </div>
  )
}
