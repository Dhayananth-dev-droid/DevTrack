import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  const { user } = useAuth()

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink-900 px-5 py-6 sm:px-8">
      <div className="absolute inset-0 bg-grid-faint bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" aria-hidden="true" />
      <div className="relative">
        <Logo to={user ? '/dashboard' : '/'} />
      </div>
      <main className="relative mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent-soft">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6">404 · Off the mapped path</p>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">This page took a wrong turn.</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-400">
          The address does not match a DevTrack page. Head back to a known step and keep going.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link to={user ? '/dashboard' : '/'} className="btn-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {user ? 'Back to dashboard' : 'Back to home'}
          </Link>
          {!user ? (
            <Link to="/login" className="btn-secondary">
              Sign in
            </Link>
          ) : null}
        </div>
      </main>
      <p className="relative text-center text-xs text-gray-600">DevTrack · One Problem. One Day. One Step Better.</p>
    </div>
  )
}
