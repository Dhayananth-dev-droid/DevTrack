import type { ReactNode } from 'react'
import { CheckCircle2, Code2, Compass, GitBranch } from 'lucide-react'
import { Logo } from '../components/Logo'

const POINTS = [
  { icon: Compass, text: 'One focused problem each day, with a story worth solving.' },
  { icon: Code2, text: 'Five separate skill signals. No single score to chase.' },
  { icon: GitBranch, text: 'See how your thinking changes from first attempt to final.' },
]

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-900 lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden border-r border-white/[0.06] bg-ink-850 px-12 py-10 lg:flex lg:flex-col xl:px-16">
        <div className="absolute inset-0 bg-grid-faint bg-[size:44px_44px] opacity-70" aria-hidden="true" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-accent/20 blur-[120px]" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-mint/10 blur-[100px]" aria-hidden="true" />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative my-auto max-w-xl py-12">
          <p className="eyebrow mb-5">One problem. One day. One step better.</p>
          <h2 className="text-balance font-display text-[2.55rem] font-bold leading-[1.12] tracking-tight text-white xl:text-5xl">
            Become a better
            <span className="block text-accent-soft">problem solver.</span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-gray-400">
            Practice smarter, understand your thinking, and build coding independence one focused problem at a time.
          </p>

          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-accent-soft">
                  <point.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="pt-1.5 text-sm leading-relaxed text-gray-300">{point.text}</span>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-white/[0.08] bg-ink-900/70 p-5 shadow-card backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">Today’s step</p>
                <p className="mt-1 font-display text-sm font-semibold text-white">Understand the recursive step</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/25 bg-mint/10 px-2.5 py-1 text-[11px] font-medium text-mint-soft">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Small win
              </span>
            </div>
            <div className="mt-4 rounded-xl border border-white/[0.06] bg-ink-950/80 p-4 font-mono text-xs leading-relaxed">
              <p className="text-gray-500">// The base case is a promise.</p>
              <p className="mt-1 text-gray-300">
                <span className="text-accent-soft">if</span> (n == <span className="text-amber-soft">0</span>){' '}
                <span className="text-accent-soft">return</span> <span className="text-amber-soft">0</span>;
              </p>
              <p className="text-gray-300">
                <span className="text-accent-soft">return</span> n + sum(n - <span className="text-amber-soft">1</span>);
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-gray-600">
          “DevTrack isn’t about solving more problems. It’s about becoming a better problem solver.”
        </p>
      </section>

      {/* Form panel */}
      <section className="relative flex min-h-screen flex-col px-5 pb-10 pt-7 sm:px-8 lg:justify-center lg:px-14 lg:py-12 xl:px-24">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Logo />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">One step better</span>
        </div>
        <div className="mx-auto w-full max-w-[430px]">{children}</div>
        <p className="mx-auto mt-8 w-full max-w-[430px] text-center text-[11px] leading-relaxed text-gray-600 lg:mt-10">
          Real account data is stored by the DevTrack FastAPI backend. Passwords never touch this frontend.
        </p>
      </section>
    </div>
  )
}
