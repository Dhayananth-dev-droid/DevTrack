import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Flame, LogOut, Menu, X } from 'lucide-react'
import { Avatar } from '../components/Avatar'
import { BackendStatus } from '../components/BackendStatus'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { cn } from '../utils/cn'
import { ALL_NAV_ITEMS, getPageLabel, NAV_GROUPS } from '../utils/navigation'

function SidebarContent({
  onNavigate,
  onLogout,
  onClose,
}: {
  onNavigate?: () => void
  onLogout: () => void
  onClose?: () => void
}) {
  const { pathname } = useLocation()

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
        <Logo to="/dashboard" onClick={onNavigate} />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex > 0 ? 'mt-5' : ''}>
            <p className="mb-1.5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.to ||
                  (item.to !== '/dashboard' && pathname.startsWith(`${item.to}/`)) ||
                  (item.to === '/community' && pathname.startsWith('/developers/'))
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                        isActive
                          ? 'bg-accent/[0.13] text-white'
                          : 'text-gray-400 hover:bg-white/[0.045] hover:text-gray-100',
                      )}
                    >
                      {isActive ? (
                        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent-soft" aria-hidden="true" />
                      ) : null}
                      <Icon
                        className={cn(
                          'h-[17px] w-[17px] shrink-0 transition-colors',
                          isActive ? 'text-accent-soft' : 'text-gray-500 group-hover:text-gray-300',
                        )}
                        aria-hidden="true"
                      />
                      {item.label}
                    </NavLink>
                  </li>
                )
              })}
              {group.label === 'Account' ? (
                <li>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-gray-400 transition-colors hover:bg-coral/[0.08] hover:text-coral-soft"
                  >
                    <LogOut className="h-[17px] w-[17px] shrink-0 text-gray-500 transition-colors group-hover:text-coral-soft" aria-hidden="true" />
                    Logout
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/[0.06] px-4 py-3.5">
        <BackendStatus variant="compact" className="mb-2.5 px-1" />
        <p className="px-1 text-[10px] leading-relaxed text-gray-600">
          Practice data is demo data. Account data comes from the API.
        </p>
      </div>
    </div>
  )
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const { user, logout } = useAuth()
  const { state } = useDemo()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  const pageLabel = getPageLabel(location.pathname)
  const activeItem = ALL_NAV_ITEMS.find((item) => item.label === pageLabel)
  const ActiveIcon = activeItem?.icon

  const handleLogout = () => {
    logout()
    setLogoutOpen(false)
    setMobileOpen(false)
    toast.success('Signed out', 'Your JWT was removed from this browser.')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-ink-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-white/[0.06] bg-ink-850/95 lg:flex">
        <SidebarContent onLogout={() => setLogoutOpen(true)} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Workspace navigation">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-ink-950/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation overlay"
            tabIndex={-1}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[286px] max-w-[86vw] animate-slide-in-right flex-col border-r border-white/10 bg-ink-850 shadow-2xl">
            <SidebarContent
              onNavigate={() => setMobileOpen(false)}
              onLogout={() => {
                setMobileOpen(false)
                setLogoutOpen(true)
              }}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-ink-900/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 bg-white/[0.03] p-2 text-gray-300 transition hover:bg-white/[0.07] hover:text-white lg:hidden"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex min-w-0 items-center gap-2.5">
              {ActiveIcon ? <ActiveIcon className="hidden h-4 w-4 shrink-0 text-accent-soft sm:block" aria-hidden="true" /> : null}
              <span className="truncate text-sm font-medium text-gray-200">{pageLabel}</span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-gray-600 sm:inline">
                demo workspace
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            {state.currentStreak > 0 ? (
              <span
                className="hidden items-center gap-1.5 text-xs text-gray-400 sm:inline-flex"
                title="Practice rhythm from demo data"
              >
                <Flame className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                {state.currentStreak}-day rhythm
              </span>
            ) : null}
            <BackendStatus variant="compact" className="hidden md:inline-flex" />
            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl p-1 pr-2 transition hover:bg-white/[0.05]"
                aria-label="Open your profile"
              >
                <Avatar name={user.username} size="sm" tone="indigo" />
                <span className="hidden max-w-[120px] truncate text-xs font-medium text-gray-200 sm:block">{user.username}</span>
              </Link>
            ) : null}
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of DevTrack?"
        description="Your access token will be removed from this browser. Any demo progress saved on this device stays here."
        confirmLabel="Log out"
        cancelLabel="Stay signed in"
        tone="danger"
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  )
}
