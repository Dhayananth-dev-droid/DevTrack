import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { BackendStatus } from '../components/BackendStatus'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getApiErrorInfo } from '../utils/apiError'
import { getSafeNext } from '../utils/routing'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

interface FieldErrors {
  username?: string
  email?: string
  password?: string
  confirmPassword?: string
}

function passwordStrength(password: string): { score: 0 | 1 | 2 | 3; label: string } {
  if (password.length === 0) return { score: 0, label: 'Use at least 8 characters.' }
  let points = 0
  if (password.length >= MIN_PASSWORD_LENGTH) points += 1
  if (password.length >= 12) points += 1
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) points += 1
  if (/[^A-Za-z0-9]/.test(password)) points += 1
  if (points <= 1) return { score: 1, label: 'Keep going — add more length or variety.' }
  if (points <= 2) return { score: 2, label: 'Good. A little more length makes it stronger.' }
  return { score: 3, label: 'Strong password.' }
}

export function RegisterPage() {
  useDocumentTitle('Create your account')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { register } = useAuth()
  const toast = useToast()

  const nextPath = getSafeNext(searchParams.get('next'), '/assessment')
  const loginHref = nextPath !== '/dashboard' ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const strength = useMemo(() => passwordStrength(password), [password])

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (formError) setFormError(null)
  }

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    const cleanUsername = username.trim()
    const cleanEmail = email.trim()

    if (!cleanUsername) next.username = 'Choose a username.'
    else if (cleanUsername.length < 3) next.username = 'Username must be at least 3 characters.'
    else if (cleanUsername.length > 50) next.username = 'Username must be 50 characters or fewer.'

    if (!cleanEmail) next.email = 'Enter your email address.'
    else if (!EMAIL_PATTERN.test(cleanEmail)) next.email = 'Enter a valid email address, like you@example.com.'

    if (!password) next.password = 'Create a password.'
    else if (password.length < MIN_PASSWORD_LENGTH) next.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`

    if (!confirmPassword) next.confirmPassword = 'Re-enter your password.'
    else if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match. Check both fields.'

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
      const result = await register({
        username: username.trim(),
        email: email.trim(),
        password,
      })
      toast.success('Account created.', `Welcome, ${result.user.username}. Sign in to continue.`)
      navigate(`/login?registered=1&next=${encodeURIComponent(nextPath)}`, { replace: true })
    } catch (error) {
      const info = getApiErrorInfo(error, 'We could not create your account. Please try again.')
      if (info.field) {
        setErrors((prev) => ({ ...prev, [info.field as keyof FieldErrors]: info.message }))
        if (info.status === 409 || (info.status !== undefined && info.status >= 500)) {
          setFormError('We could not create that account. Check the highlighted field.')
        }
      } else {
        setFormError(info.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const passwordFieldType = showPassword ? 'text' : 'password'

  return (
    <>
      <div className="mb-7">
        <p className="eyebrow mb-3">Create your account</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-[2.1rem]">Start with one step.</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-gray-400">
          Create your account, then take a short assessment to choose your starting point. It stays private.
        </p>
      </div>

      {formError ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-coral/25 bg-coral/[0.07] px-4 py-3.5 text-sm text-coral-soft" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">{formError}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="register-username" className="field-label">
            Username
          </label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="register-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                clearFieldError('username')
              }}
              placeholder="How should we know you?"
              className={`field-input pl-10 ${errors.username ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'register-username-error' : undefined}
              disabled={isSubmitting}
              maxLength={60}
            />
          </div>
          {errors.username ? (
            <p id="register-username-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.username}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className="field-label">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="register-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                clearFieldError('email')
              }}
              placeholder="you@example.com"
              className={`field-input pl-10 ${errors.email ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {errors.email ? (
            <p id="register-email-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-password" className="field-label">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="register-password"
              name="password"
              type={passwordFieldType}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                clearFieldError('password')
              }}
              placeholder="At least 8 characters"
              className={`field-input pl-10 pr-12 ${errors.password ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.password)}
              aria-describedby="register-password-help register-password-error"
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.06] hover:text-gray-200"
              aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
              aria-pressed={showPassword}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>

          <div className="mt-2 flex items-center gap-2" aria-hidden="true">
            {[0, 1, 2].map((segment) => (
              <span
                key={segment}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  password.length === 0
                    ? 'bg-white/[0.07]'
                    : segment < strength.score
                      ? strength.score === 1
                        ? 'bg-coral'
                        : strength.score === 2
                          ? 'bg-amber'
                          : 'bg-mint'
                      : 'bg-white/[0.07]'
                }`}
              />
            ))}
          </div>
          <p id="register-password-help" className="mt-1.5 text-xs text-gray-500">
            {strength.label}
          </p>
          {errors.password ? (
            <p id="register-password-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-confirm" className="field-label">
            Confirm password
          </label>
          <div className="relative">
            <Check className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
            <input
              id="register-confirm"
              name="confirmPassword"
              type={passwordFieldType}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                clearFieldError('confirmPassword')
              }}
              placeholder="Type your password again"
              className={`field-input pl-10 ${errors.confirmPassword ? 'border-coral/60 focus:border-coral focus:ring-coral/20' : ''}`}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
              disabled={isSubmitting}
            />
          </div>
          {errors.confirmPassword ? (
            <p id="register-confirm-error" className="field-error">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary mt-2 h-12 w-full text-[15px]">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating your account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-400">
        Already have an account?{' '}
        <Link to={loginHref} className="link">
          Sign in
        </Link>
      </p>

      <BackendStatus className="mt-6" />
    </>
  )
}
