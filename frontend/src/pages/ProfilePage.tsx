import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Database,
  Fingerprint,
  Mail,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Avatar } from '../components/Avatar'
import { BadgeMedal } from '../components/BadgeMedal'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { ProgressBar } from '../components/ProgressBar'
import { LoadingState } from '../components/States'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { cn } from '../utils/cn'
import { formatDate, formatMonthYear } from '../utils/date'

function AccountDetail({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof UserRound
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-4">
      <dt className="flex items-center gap-2 text-xs font-medium text-gray-500">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1.5 break-words text-sm font-medium text-gray-100">{value}</dd>
      {hint ? <p className="mt-1 text-[11px] leading-snug text-gray-600">{hint}</p> : null}
    </div>
  )
}

export function ProfilePage() {
  useDocumentTitle('Profile')
  const { user, refreshProfile } = useAuth()
  const { state, level, achievements, earnedAchievements } = useDemo()
  const toast = useToast()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (isRefreshing) return
    setIsRefreshing(true)
    try {
      const profile = await refreshProfile()
      if (profile) {
        toast.success('Profile refreshed', 'Loaded the latest account details from GET /profile.')
      } else {
        toast.error('Could not refresh profile', 'The backend did not return your profile. Sign in again if this keeps happening.')
      }
    } finally {
      setIsRefreshing(false)
    }
  }

  if (!user) {
    return <LoadingState label="Loading your account…" />
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Your profile"
        description="Real account details from GET /profile, kept separate from the demo practice identity below."
        badges={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-mint-soft">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            Live account
          </span>
        }
        actions={
          <>
            <button type="button" onClick={() => void handleRefresh()} disabled={isRefreshing} className="btn-secondary">
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} aria-hidden="true" />
              {isRefreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <Link to="/settings" className="btn-primary">
              <Settings className="h-4 w-4" aria-hidden="true" />
              Settings
            </Link>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        {/* Real account card */}
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar name={user.username} size="xl" tone="indigo" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="break-words font-display text-2xl font-bold tracking-tight text-white">{user.username}</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified by session
                </span>
              </div>
              <p className="mt-1.5 break-words text-sm text-gray-400">{user.email}</p>
              <p className="mt-2 text-xs text-gray-500">DevTrack member since {formatMonthYear(user.created_at)}</p>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2">
            <AccountDetail icon={UserRound} label="Username" value={user.username} hint="Returned by GET /profile" />
            <AccountDetail icon={Mail} label="Email address" value={user.email} hint="Used as the username field when signing in" />
            <AccountDetail icon={Fingerprint} label="Account ID" value={`#${user.id}`} hint="Assigned by the backend database" />
            <AccountDetail icon={CalendarDays} label="Member since" value={formatDate(user.created_at)} hint={formatMonthYear(user.created_at)} />
          </dl>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-ink-900/50 p-4 text-xs leading-relaxed text-gray-500">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
            <p>
              This card uses the real FastAPI response from <code className="font-mono text-gray-400">GET /profile</code>. Account
              changes are not available yet because the backend exposes no update endpoint.
            </p>
          </div>
        </article>

        {/* Demo practice snapshot */}
        <aside className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-white">Practice snapshot</h2>
            <DemoBadge />
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-500">Sample workspace data. Not stored in PostgreSQL.</p>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-white">Level {level.level}</p>
              <p className="mt-1 text-sm font-medium text-accent-soft">{level.title}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.12em] text-gray-500">XP</p>
              <p className="mt-1 font-mono text-lg font-semibold text-gray-100">{state.xp.toLocaleString()}</p>
            </div>
          </div>

          <ProgressBar value={level.progressPercent} tone="accent" className="mt-4" label="Progress to next level" />
          <p className="mt-2 text-xs text-gray-500">
            {level.nextLevelXp ? `${level.xpToNext.toLocaleString()} XP to Level ${level.level + 1}` : 'Top level reached'}
          </p>

          <dl className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Rhythm</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{state.currentStreak}d</dd>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Best</dt>
              <dd className="mt-1 text-sm font-semibold text-white">{state.bestStreak}d</dd>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-3">
              <dt className="text-[10px] uppercase tracking-[0.08em] text-gray-500">Badges</dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {earnedAchievements.length}/{achievements.length}
              </dd>
            </div>
          </dl>

          <Link to={`/developers/${encodeURIComponent(user.username)}`} className="btn-secondary mt-5 w-full">
            Preview public developer profile
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-2.5 text-center text-[11px] leading-relaxed text-gray-600">Public profile preview uses demo data.</p>
        </aside>
      </div>

      {/* Badge cabinet */}
      <section id="badges" aria-labelledby="badge-cabinet-heading">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="badge-cabinet-heading" className="font-display text-xl font-semibold tracking-tight text-white">
                Badge cabinet
              </h2>
              <DemoBadge />
            </div>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gray-400">
              Badges reward quality, mastery, and independence — not just the number of problems you finish. Locked badges show exactly
              what earns them.
            </p>
          </div>
          <p className="shrink-0 font-mono text-[11px] text-gray-500">
            {earnedAchievements.length} of {achievements.length} earned
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {achievements.map((badge) => (
            <article
              key={badge.id}
              className={cn(
                'flex flex-col rounded-2xl border p-4 sm:p-5',
                badge.earned ? 'border-amber/20 bg-amber/[0.035]' : 'border-white/[0.06] bg-ink-900/40',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <BadgeMedal icon={badge.icon} earned={badge.earned} size="md" />
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em]',
                    badge.earned ? 'border-mint/25 bg-mint/10 text-mint-soft' : 'border-white/[0.07] bg-white/[0.03] text-gray-500',
                  )}
                >
                  {badge.earned ? 'Earned' : 'Locked'}
                </span>
              </div>
              <h3 className={cn('mt-4 font-display text-base font-semibold', badge.earned ? 'text-white' : 'text-gray-300')}>
                {badge.name}
              </h3>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-gray-400">{badge.description}</p>
              <p className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] leading-relaxed text-gray-500">
                {badge.earned ? `Earned ${formatDate(badge.earnedAt)}` : `How to earn: ${badge.criteria}`}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
