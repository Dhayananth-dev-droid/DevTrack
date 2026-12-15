import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getSafeNext } from '../utils/routing'
import { LoadingScreen } from './States'

/** Waits for session restore, then sends unauthenticated visitors to /login. */
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingScreen label="Checking your session…" />
  if (!user) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }
  return <Outlet />
}

/** Login and Register are only for signed-out visitors. */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  const [searchParams] = useSearchParams()

  if (isLoading) return <LoadingScreen label="Checking your session…" />
  if (user) {
    return <Navigate to={getSafeNext(searchParams.get('next'))} replace />
  }
  return <>{children}</>
}
