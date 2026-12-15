import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Code2, Database, RotateCcw, Save, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DemoBadge } from '../components/DemoBadge'
import { PageHeader } from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { cn } from '../utils/cn'
import {
  EDITOR_FONT_SIZES,
  getPreferences,
  savePreferences,
  type AppPreferences,
} from '../utils/preferences'

interface ToggleRowProps {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (next: boolean) => void
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-5 border-t border-white/[0.06] py-4 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium text-gray-200">
          {label}
        </label>
        <p id={`${id}-description`} className="mt-1 text-xs leading-relaxed text-gray-500">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-description`}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors',
          checked ? 'border-accent/50 bg-accent' : 'border-white/10 bg-white/[0.07]',
        )}
      >
        <span
          className={cn(
            'block h-4 w-4 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]',
          )}
          aria-hidden="true"
        />
      </button>
    </div>
  )
}

export function SettingsPage() {
  useDocumentTitle('Settings')
  const { user } = useAuth()
  const { resetDemoState } = useDemo()
  const toast = useToast()

  const [saved, setSaved] = useState<AppPreferences>(() => getPreferences())
  const [preferences, setPreferences] = useState<AppPreferences>(() => getPreferences())
  const [resetOpen, setResetOpen] = useState(false)
  const isDirty = JSON.stringify(preferences) !== JSON.stringify(saved)

  const update = <K extends keyof AppPreferences>(key: K, value: AppPreferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }))
  }

  const handleSave = () => {
    savePreferences(preferences)
    setSaved(preferences)
    toast.success('Preferences saved', 'They will apply the next time you open Practice Arena or Daily Quest on this device.')
  }

  const handleResetDemo = () => {
    resetDemoState()
    setResetOpen(false)
    toast.success('Demo progress reset', 'XP, rhythm, reflections, and badges are back to the sample starting point.')
  }

  if (!user) {
    return null
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account and workspace"
        title="Settings"
        description="Your account is managed by the real backend. Editor preferences and demo progress are stored only on this device."
        badges={<DemoBadge kind="prototype" label="Local preferences" />}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Account */}
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-accent-soft">
                <UserRound className="h-4 w-4" aria-hidden="true" />
              </span>
              Account
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-mint-soft">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Live data
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">Read-only details from your real DevTrack account.</p>

          <dl className="mt-5 space-y-3">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-ink-900/50 px-4 py-3">
              <dt className="text-xs text-gray-500">Username</dt>
              <dd className="truncate text-sm font-medium text-gray-100">{user.username}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-ink-900/50 px-4 py-3">
              <dt className="text-xs text-gray-500">Email</dt>
              <dd className="truncate text-sm font-medium text-gray-100">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-ink-900/50 px-4 py-3">
              <dt className="text-xs text-gray-500">Account ID</dt>
              <dd className="font-mono text-sm font-medium text-gray-100">#{user.id}</dd>
            </div>
          </dl>

          <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-ink-900/50 p-4 text-xs leading-relaxed text-gray-500">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
            Profile editing, password changes, and email updates are not shown because those backend endpoints do not exist yet.
          </p>

          <Link to="/profile" className="btn-secondary mt-5">
            View profile
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </article>

        {/* Editor preferences */}
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-accent-soft">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              </span>
              Editor preferences
            </h2>
            <DemoBadge kind="prototype" label="Saved on this device" />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            These options change the Monaco editor in Practice Arena and Daily Quest. They are stored in this browser.
          </p>

          <div className="mt-5">
            <label htmlFor="editor-font-size" className="field-label">
              Editor font size
            </label>
            <select
              id="editor-font-size"
              value={preferences.editorFontSize}
              onChange={(event) => update('editorFontSize', Number(event.target.value))}
              className="field-input"
            >
              {EDITOR_FONT_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size} px
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6">
            <ToggleRow
              id="toggle-line-numbers"
              label="Show line numbers"
              description="Show the line number gutter in the editor."
              checked={preferences.showLineNumbers}
              onChange={(next) => update('showLineNumbers', next)}
            />
            <ToggleRow
              id="toggle-word-wrap"
              label="Wrap long lines"
              description="Wrap code at the edge of the editor instead of scrolling sideways."
              checked={preferences.wordWrap}
              onChange={(next) => update('wordWrap', next)}
            />
            <ToggleRow
              id="toggle-autosave"
              label="Auto-save code drafts"
              description="Keep your work-in-progress per language in this browser, so a refresh does not lose it."
              checked={preferences.autoSaveDrafts}
              onChange={(next) => update('autoSaveDrafts', next)}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <p className="text-xs text-gray-500" aria-live="polite">
              {isDirty ? 'You have unsaved changes.' : 'Preferences are saved on this device.'}
            </p>
            <button type="button" onClick={handleSave} disabled={!isDirty} className="btn-primary">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save preferences
            </button>
          </div>
        </article>

        {/* Demo reset */}
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-amber-soft">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </span>
              Demo workspace
            </h2>
            <DemoBadge />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">
            Practice history, XP, badges, quest reflections, and review progress are demo data saved for your account in this browser.
          </p>
          <div className="mt-5 rounded-xl border border-coral/20 bg-coral/[0.04] p-4">
            <p className="text-sm font-medium text-gray-200">Reset demo progress</p>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
              Returns XP, rhythm, badges, assessment starting point, and reflections to the sample starting values. Your real account and
              session token are not changed.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="btn mt-4 border border-coral/25 bg-coral/10 text-coral-soft hover:bg-coral/20"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset demo progress
            </button>
          </div>
        </article>

        {/* Privacy */}
        <article className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-semibold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.035] text-mint-soft">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              Session and privacy
            </h2>
          </div>
          <ul className="mt-4 space-y-3">
            {[
              { icon: ShieldCheck, text: 'Your JWT is kept in this browser and attached as a Bearer token on protected requests.' },
              { icon: Code2, text: 'Passwords are sent only to the FastAPI /login form and are never stored by the frontend.' },
              { icon: Database, text: 'Demo progress and editor preferences never leave this browser.' },
            ].map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-400">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
                {item.text}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl border border-white/[0.06] bg-ink-900/50 p-4 text-xs leading-relaxed text-gray-500">
            To end this session, use Logout in the sidebar. It removes the token from this browser immediately.
          </p>
        </article>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset demo progress?"
        description="This resets XP, streak, badges, quest reflections, assessment starting point, and review progress for this account in this browser. It does not change your real DevTrack account."
        confirmLabel="Reset demo progress"
        cancelLabel="Keep my progress"
        tone="danger"
        onConfirm={handleResetDemo}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  )
}
