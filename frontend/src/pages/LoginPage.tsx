import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole, Mail } from 'lucide-react'
import { BackendStatus } from '../components/BackendStatus'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getLoginErrorMessage } from '../utils/apiError'
import { getSafeNext } from '../utils/routing'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface FieldErrors {
  email?: string
  password?: string
}

export function LoginPage() {
  useDocumentTitle('Sign in')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuth()
  const toast = useToast()

  const nextPath = getSafeNext(searchParams.get('next'))
  const justRegistered = searchParams.get('registered') === '1'
  const sessionExpired = searchParams.get('expired') === '1'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    const cleanEmail = email.trim()
    if (!cleanEmail) next.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(cleanEmail)) next.email = 'Enter a valid email address, like you@example.com.'
    if (!password) next.password = 'Enter your password.'
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const profile = await login(email.trim(), password)
      toast.success(`Welcome back, ${profile.username}.`, 'Your session is active.')
      navigate(nextPath, { replace: true })
    } catch (error) {
      setFormError(getLoginErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const registerHref = nextPath !== '/dashboard' ? `/register?next=${encodeURIComponent(nextPath)}` : '/register'

  return (
    <>
      <div className="mb-8">
        <p className="eyebrow mb-3">Welcome back</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-[2.1rem]">Sign in to DevTrack.</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-gray-400">
          Pick up your next step. Your session is protected with a short-lived access token.
        </p>
      </div>

      {justRegistered ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-mint/25 bg-mint/[0.07] px-4 py-3.5 text-sm text-mint-soft" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            {nextPath === '/assessment'
              ? 'Account created. Sign in to start your short skill assessment.'
              : 'Account created. Sign in to continue to your workspace.'}
          </p>
        </div>
      ) : null}

      {sessionExpired ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber/25 bg-amber/[0.07] px-4 py-3.5 text-sm text-amber-soft" role="status">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">Your session ended or the token was no longer valid. Sign in again to continue.</p>
        </div>
      ) : null}

      {formError ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-coral/25 bg-coral/[0.07] px-4 py-3.5 text-sm text-coral-soft" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{formError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="login-email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                if (formError) setFormError(null)
              }}
              placeholder="you@example.com"
              className={`field-input pl-10 ${errors.email ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {errors.email ? (
            <p id="login-email-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="login-password" className="field-label">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                if (formError) setFormError(null)
              }}
              placeholder="Enter your password"
              className={`field-input pl-10 pr-12 ${errors.password ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.06] hover:text-gray-200"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
          {errors.password ? (
            <p id="login-password-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.password}
            </p>
          ) : null}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary h-12 w-full text-[15px]">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-400">
        New to DevTrack?{' '}
        <Link to={registerHref} className="link">
          Create an account
        </Link>
      </p>

      <BackendStatus className="mt-8" />
    </>
  )
}
