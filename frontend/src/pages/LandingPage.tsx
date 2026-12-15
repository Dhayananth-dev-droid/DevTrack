import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Brain,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Code2,
  Compass,
  Flame,
  GitBranch,
  Layers,
  Lightbulb,
  Menu,
  MessageSquareText,
  Network,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { BackendStatus } from '../components/BackendStatus'
import { DemoBadge } from '../components/DemoBadge'
import { Logo } from '../components/Logo'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const NAV_LINKS = [
  { href: '#philosophy', label: 'Philosophy' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#skills', label: 'Skill tree' },
  { href: '#thinktrace', label: 'ThinkTrace' },
  { href: '#community', label: 'Community' },
]

const HERO_POINTS = ['One focused problem a day', 'Reflection built in', 'No single score to chase']

const STEPS = [
  {
    number: '01',
    icon: Target,
    title: 'Show up for one problem',
    body: 'A daily quest gives you a single, focused problem with a story worth solving. No endless list. No decision fatigue.',
  },
  {
    number: '02',
    icon: Lightbulb,
    title: 'Think before you reveal',
    body: 'Three progressive hints nudge your thinking forward. The learning guide asks questions. The full solution stays behind an explicit request.',
  },
  {
    number: '03',
    icon: GitBranch,
    title: 'Compare first and final',
    body: 'ThinkTrace replays your attempts and code versions, so you can name what changed and why.',
  },
  {
    number: '04',
    icon: BarChart3,
    title: 'Watch separate skills move',
    body: 'Problem-solving, efficiency, concepts, independence, and language each have their own signal. No single number flattens your growth.',
  },
]

const SKILL_STYLES: Record<string, { rect: string; stroke: string; text: string; sub: string; label: string }> = {
  mastered: {
    rect: '#10261E',
    stroke: '#22C55E',
    text: '#F3F4F6',
    sub: '#4ADE80',
    label: 'Mastered',
  },
  learning: {
    rect: '#171B38',
    stroke: '#6366F1',
    text: '#F3F4F6',
    sub: '#A5B4FC',
    label: 'Learning',
  },
  'suggested-next': {
    rect: '#2A2010',
    stroke: '#F59E0B',
    text: '#F3F4F6',
    sub: '#FBBF24',
    label: 'Suggested next',
  },
  available: {
    rect: '#111827',
    stroke: '#475569',
    text: '#E5E7EB',
    sub: '#94A3B8',
    label: 'Available',
  },
  locked: {
    rect: '#0E1527',
    stroke: '#263149',
    text: '#9CA3AF',
    sub: '#64748B',
    label: 'Locked',
  },
}

const PREVIEW_SKILLS: { id: string; label: string; state: keyof typeof SKILL_STYLES; x: number; y: number }[] = [
  { id: 'arrays', label: 'Arrays', state: 'mastered', x: 10, y: 18 },
  { id: 'strings', label: 'Strings', state: 'mastered', x: 10, y: 140 },
  { id: 'pointers', label: 'Pointers', state: 'learning', x: 10, y: 262 },
  { id: 'recursion', label: 'Recursion', state: 'suggested-next', x: 212, y: 18 },
  { id: 'searching', label: 'Searching', state: 'mastered', x: 212, y: 100 },
  { id: 'hashing', label: 'Hashing', state: 'mastered', x: 212, y: 262 },
  { id: 'linked-lists', label: 'Linked Lists', state: 'locked', x: 414, y: 86 },
  { id: 'sliding-window', label: 'Sliding Window', state: 'available', x: 414, y: 200 },
  { id: 'trees', label: 'Trees', state: 'locked', x: 414, y: 314 },
]

const PREVIEW_EDGES: [string, string][] = [
  ['arrays', 'recursion'],
  ['arrays', 'searching'],
  ['arrays', 'hashing'],
  ['strings', 'hashing'],
  ['pointers', 'recursion'],
  ['recursion', 'linked-lists'],
  ['pointers', 'linked-lists'],
  ['hashing', 'sliding-window'],
  ['linked-lists', 'trees'],
  ['recursion', 'trees'],
]

function SkillMapPreview() {
  const byId = Object.fromEntries(PREVIEW_SKILLS.map((node) => [node.id, node]))
  const nodeWidth = 138
  const nodeHeight = 56

  const center = (node: (typeof PREVIEW_SKILLS)[number]) => ({
    x: node.x + nodeWidth / 2,
    y: node.y + nodeHeight / 2,
  })

  return (
    <svg
      viewBox="0 0 562 388"
      role="img"
      aria-label="Preview of a DevTrack skill tree. Arrays, Strings, Searching and Hashing are mastered. Recursion is suggested next. Linked Lists and Trees are locked."
      className="h-auto w-full"
    >
      <defs>
        <pattern id="skill-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(148,163,184,0.16)" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="562" height="388" rx="16" fill="#0B1020" />
      <rect x="0" y="0" width="562" height="388" rx="16" fill="url(#skill-dots)" />

      {PREVIEW_EDGES.map(([fromId, toId]) => {
        const from = byId[fromId]
        const to = byId[toId]
        const a = center(from)
        const b = center(to)
        const startX = b.x > a.x ? a.x + nodeWidth / 2 : a.x - nodeWidth / 2
        const endX = b.x > a.x ? b.x - nodeWidth / 2 : b.x + nodeWidth / 2
        const bend = Math.max(36, Math.abs(endX - startX) * 0.5)
        const active = from.state !== 'locked' && to.state !== 'locked'
        return (
          <path
            key={`${fromId}-${toId}`}
            d={`M ${startX} ${a.y} C ${startX + (b.x > a.x ? bend : -bend)} ${a.y}, ${endX + (b.x > a.x ? -bend : bend)} ${b.y}, ${endX} ${b.y}`}
            fill="none"
            stroke={active ? 'rgba(129,140,248,0.42)' : 'rgba(100,116,139,0.24)'}
            strokeWidth="1.6"
            strokeDasharray={to.state === 'locked' ? '4 5' : undefined}
          />
        )
      })}

      {PREVIEW_SKILLS.map((node) => {
        const style = SKILL_STYLES[node.state]
        return (
          <g key={node.id}>
            <rect x={node.x} y={node.y} width={nodeWidth} height={nodeHeight} rx="12" fill={style.rect} stroke={style.stroke} strokeWidth="1.2" />
            <circle cx={node.x + 16} cy={node.y + 20} r="3.5" fill={style.sub} />
            <text x={node.x + 27} y={node.y + 24} fill={style.text} fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="600">
              {node.label}
            </text>
            <text x={node.x + 16} y={node.y + 43} fill={style.sub} fontFamily="Inter, sans-serif" fontSize="10.5" fontWeight="500">
              {style.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function SectionIntro({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string
  title: string
  description?: string
  centered?: boolean
}) {
  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 className="text-balance font-display text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
        {title}
      </h2>
      {description ? <p className="mt-4 text-[15px] leading-relaxed text-gray-400 sm:text-base">{description}</p> : null}
    </div>
  )
}

export function LandingPage() {
  useDocumentTitle('One Problem. One Day. One Step Better.')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen overflow-x-hidden bg-ink-900 text-gray-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-900/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-sm text-gray-400 transition hover:text-white">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2.5 sm:flex">
            <Link to="/login" className="btn-ghost px-3">
              Sign in
            </Link>
            <Link to="/register" className="btn-primary">
              Start free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <button
            type="button"
            className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:bg-white/[0.06] hover:text-white sm:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-white/[0.06] bg-ink-900 px-5 pb-5 pt-3 sm:hidden">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-2 py-3 text-sm text-gray-300 transition hover:bg-white/[0.05] hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Link to="/login" className="btn-secondary" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/register" className="btn-primary" onClick={() => setMenuOpen(false)}>
                Start free
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:linear-gradient(to_bottom,black_10%,transparent_88%)]" aria-hidden="true" />
          <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-12 lg:pb-36 lg:pt-24">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 text-xs text-gray-300">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
                A deliberate practice workspace for developers
              </p>
              <h1 className="mt-6 text-balance font-display text-[2.65rem] font-bold leading-[1.06] tracking-[-0.035em] text-white sm:text-6xl xl:text-[4.35rem]">
                Become a <span className="text-accent-soft">Better</span> Problem Solver.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-gray-400 sm:text-lg">
                Practice smarter. Understand deeper. Build your coding independence one problem at a time.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/register" className="btn-primary h-12 px-6 text-[15px]">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#how-it-works" className="btn-secondary h-12 px-6 text-[15px]">
                  Explore DevTrack
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
                {HERO_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2 text-xs text-gray-400 sm:text-[13px]">
                    <Check className="h-3.5 w-3.5 text-mint" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Product preview */}
            <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:120ms]">
              <div className="absolute -inset-8 rounded-[2.5rem] bg-gradient-to-tr from-accent/20 via-transparent to-mint/10 blur-3xl" aria-hidden="true" />
              <div className="relative rounded-[1.4rem] border border-white/10 bg-ink-750/90 p-2 shadow-[0_40px_100px_-35px_rgba(0,0,0,0.9)] backdrop-blur">
                <div className="overflow-hidden rounded-[1rem] border border-white/[0.06] bg-ink-900/95">
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-coral/80" aria-hidden="true" />
                      <span className="h-2 w-2 rounded-full bg-amber/80" aria-hidden="true" />
                      <span className="h-2 w-2 rounded-full bg-mint/80" aria-hidden="true" />
                      <span className="ml-2 font-mono text-[11px] text-gray-500">today.quest</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">
                      Sample workspace
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-amber/25 bg-amber/10 px-2.5 py-1 text-[11px] font-medium text-amber-soft">Medium</span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-400">
                        <Timer className="h-3 w-3" aria-hidden="true" />
                        25 min
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-gray-400">
                        <Zap className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                        120 XP
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-white">The Midnight Inventory</h2>
                    <p className="mt-2 text-sm leading-relaxed text-gray-400">
                      A bookshop’s catalogue sync leaves two copies of the same ISBN. Find the first duplicate before the morning rush.
                    </p>

                    <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.07] bg-ink-950/90">
                      <div className="flex items-center justify-between border-b border-white/[0.05] px-3.5 py-2">
                        <span className="font-mono text-[10px] text-gray-500">first_duplicate.py</span>
                        <span className="font-mono text-[10px] text-accent-soft">Python</span>
                      </div>
                      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[11.5px] leading-6 text-gray-300 sm:text-xs">
                        <code>
                          <span className="text-gray-600">1</span>{'  '}
                          <span className="text-accent-soft">def</span> <span className="text-sky-300">first_duplicate</span>(isbns):{'\n'}
                          <span className="text-gray-600">2</span>{'      '}seen = <span className="text-sky-300">set</span>(){'\n'}
                          <span className="text-gray-600">3</span>{'      '}
                          <span className="text-accent-soft">for</span> code <span className="text-accent-soft">in</span> isbns:{'\n'}
                          <span className="text-gray-600">4</span>{'          '}
                          <span className="text-accent-soft">if</span> code <span className="text-accent-soft">in</span> seen:{'\n'}
                          <span className="text-gray-600">5</span>{'              '}
                          <span className="text-accent-soft">return</span> code{'  '}
                          <span className="text-gray-600"># found it</span>
                        </code>
                      </pre>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                      <span className="inline-flex items-center gap-2 text-xs text-gray-400">
                        <Lightbulb className="h-3.5 w-3.5 text-amber-soft" aria-hidden="true" />
                        Hint 1 of 3 unlocked
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mint-soft">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Reflection saved
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-8 -left-4 hidden w-[268px] rounded-2xl border border-white/10 bg-ink-750/95 p-4 shadow-2xl backdrop-blur-xl lg:block">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-soft">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">Recommended because</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-200">
                      You recently struggled with recursion base cases. This problem makes the stopping condition visible.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-3 -top-7 hidden rounded-2xl border border-mint/20 bg-[#0F211C]/95 px-4 py-3 shadow-2xl backdrop-blur-xl lg:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mint-soft/80">Skill signal</p>
                <p className="mt-1 text-sm font-semibold text-white">Coding independence</p>
                <p className="mt-0.5 text-[11px] text-gray-400">Fewer hints needed than last week</p>
              </div>
            </div>
          </div>
        </section>

        {/* Value strip */}
        <section className="border-y border-white/[0.06] bg-ink-850/50">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-white/[0.06] px-5 sm:px-8 lg:grid-cols-4 lg:divide-x">
            {[
              { value: '1', label: 'focused problem a day' },
              { value: '17', label: 'connected skill nodes' },
              { value: '4', label: 'languages in the arena' },
              { value: '0', label: 'combined scores that flatten you' },
            ].map((item, index) => (
              <div
                key={item.label}
                className={`px-2 py-6 sm:px-6 lg:py-7 ${index < 2 ? 'border-b border-white/[0.06] lg:border-b-0' : ''} ${index % 2 === 1 ? 'border-l border-white/[0.06] lg:border-l-0' : ''}`}
              >
                <p className="font-display text-3xl font-bold tracking-tight text-white">{item.value}</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-400 sm:text-sm">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Philosophy */}
        <section id="philosophy" className="scroll-mt-24 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
            <div>
              <SectionIntro
                eyebrow="Our philosophy"
                title="More problems is not the goal. Better thinking is."
                description="Most practice platforms measure how many questions you finish. DevTrack asks a different question: are you becoming more independent in how you approach the next unfamiliar problem?"
              />
              <div className="mt-8 space-y-4">
                {[
                  { icon: Compass, title: 'Practice deliberately', text: 'One well-chosen problem beats ten rushed ones. Every session has a clear purpose.' },
                  { icon: MessageSquareText, title: 'Reflect honestly', text: 'A short reflection turns a solved problem into a reusable idea.' },
                  { icon: ShieldCheck, title: 'Grow independently', text: 'Hints are there to move you forward, not to think for you.' },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-accent-soft">
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-gray-400">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <figure className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-ink-750 p-7 shadow-card sm:p-10">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" aria-hidden="true" />
              <div className="relative">
                <span className="font-display text-6xl leading-none text-accent/50" aria-hidden="true">
                  “
                </span>
                <blockquote className="mt-2 text-balance font-display text-2xl font-medium leading-[1.38] tracking-tight text-white sm:text-[1.9rem]">
                  DevTrack isn’t about helping people solve more coding problems. It’s about helping them become better problem solvers, one day at a time.
                </blockquote>
                <figcaption className="mt-8 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                  <span className="text-sm font-medium text-gray-300">The DevTrack principle</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-gray-500">One step better</span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 border-y border-white/[0.06] bg-ink-850/40 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionIntro
              centered
              eyebrow="How it works"
              title="A simple loop that compounds."
              description="Show up. Think. Reflect. Repeat. DevTrack keeps the loop short enough to finish today and deep enough to matter next month."
            />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {STEPS.map((step, index) => (
                <article key={step.number} className="group relative rounded-2xl border border-white/[0.07] bg-ink-750/80 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-accent/30 hover:bg-ink-750">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-accent-soft">{step.number}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-gray-300 transition group-hover:border-accent/25 group-hover:text-accent-soft">
                      <step.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-lg font-semibold tracking-tight text-white">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-gray-400">{step.body}</p>
                  {index < STEPS.length - 1 ? (
                    <ChevronRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-gray-700 xl:block" aria-hidden="true" />
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Skill progression */}
        <section id="skills" className="scroll-mt-24 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-16">
            <div>
              <SectionIntro
                eyebrow="Skill progression"
                title="See where you are. And what is ready next."
                description="Seventeen connected topics — from arrays to dynamic programming — with five honest states: locked, available, learning, mastered, and suggested next."
              />
              <p className="mt-4 text-sm leading-relaxed text-gray-400">
                Unlocks follow mastery and prerequisites, not a rigid one-size-fits-all order. If you are ready for hashing, you do not have to finish trees first.
              </p>

              <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
                {[
                  { color: 'bg-mint', label: 'Mastered', text: 'You can explain it and use it.' },
                  { color: 'bg-accent', label: 'Learning', text: 'In progress, with room to grow.' },
                  { color: 'bg-amber', label: 'Suggested next', text: 'The best next step right now.' },
                  { color: 'bg-gray-500', label: 'Available', text: 'Open whenever you are curious.' },
                  { color: 'bg-gray-700', label: 'Locked', text: 'A prerequisite is still forming.' },
                ].map((state) => (
                  <li key={state.label} className="flex items-start gap-2.5 text-sm">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${state.color}`} aria-hidden="true" />
                    <span>
                      <span className="font-medium text-gray-200">{state.label}</span>
                      <span className="block text-xs leading-relaxed text-gray-500">{state.text}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <Link to="/register" className="btn-primary mt-8">
                Map your starting point
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="surface-card relative overflow-hidden p-3 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                  <p className="font-display text-sm font-semibold text-white">Your skill map</p>
                  <p className="text-xs text-gray-500">Prerequisite lines show what feeds what.</p>
                </div>
                <span className="chip">
                  <Network className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                  Recursion is suggested next
                </span>
              </div>
              <SkillMapPreview />
              <p className="mt-3 px-1 text-[11px] leading-relaxed text-gray-500">
                Sample map. Your nodes unlock from your own mastery and prerequisites. No unrelated topic is locked without a reason.
              </p>
            </div>
          </div>
        </section>

        {/* Daily quest */}
        <section className="border-y border-white/[0.06] bg-ink-850/40 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-16">
            <div className="surface-card relative overflow-hidden p-6 sm:p-8">
              <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-amber/10 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-soft">Today’s daily quest</span>
                  <span className="chip ml-auto">
                    <Compass className="h-3 w-3 text-amber-soft" aria-hidden="true" />
                    Story-driven
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-white sm:text-[1.8rem]">The Midnight Inventory</h3>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
                  <span className="font-medium text-amber-soft">Medium</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                    25 min
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-accent-soft" aria-hidden="true" />
                    120 XP
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpenCheck className="h-3.5 w-3.5 text-mint" aria-hidden="true" />
                    Reflection required
                  </span>
                </div>

                <div className="mt-6 rounded-2xl border border-white/[0.07] bg-ink-900/70 p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">The story</p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-300">
                    At 11:40 PM, the bookshop’s catalogue sync finishes with a warning. Somewhere in the returns pile, one ISBN appears twice — and the morning stock count depends on finding it first.
                  </p>
                  <div className="mt-4 flex items-start gap-2.5 border-t border-white/[0.06] pt-4">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-gray-300">
                      <span className="font-semibold text-white">Objective:</span> return the first ISBN that appears more than once. If every ISBN is unique, return <code className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-gray-200">null</code>.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs leading-relaxed text-gray-500">
                    After you solve it, you reflect. Then the quest adapts to how you worked.
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mint-soft">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Earn 120 XP + a reflection badge
                  </span>
                </div>
              </div>
            </div>

            <div>
              <SectionIntro
                eyebrow="Daily story-driven quests"
                title="A reason to care about the problem."
                description="Every daily quest begins with a short story, then gives you one clear objective. The story is tied to the problem — not wrapped around it as decoration."
              />
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: BookOpenCheck, title: 'Story and objective', text: 'Know why the problem matters before you write a line.' },
                  { icon: Lightbulb, title: 'Three layers of hints', text: 'A nudge, a direction, then an algorithm. The solution only on request.' },
                  { icon: RefreshCw, title: 'Comeback friendly', text: 'Missed a day? Pick up a lighter comeback quest. No guilt, no harsh reset.' },
                  { icon: MessageSquareText, title: 'Reflection reward', text: 'Quality thinking earns XP, not just a green “accepted”.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-white/[0.07] bg-ink-750/70 p-4">
                    <item.icon className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                    <h4 className="mt-3 text-sm font-semibold text-white">{item.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-400">{item.text}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs text-gray-500">
                <Flame className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                Consistency is encouraged gently. Missing a day lowers the streak, never your worth.
              </p>
            </div>
          </div>
        </section>

        {/* Personalized practice */}
        <section className="py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
            <div>
              <SectionIntro
                eyebrow="Personalized practice"
                title="Recommendations that explain themselves."
                description="No black box. Every suggested problem tells you which part of your recent work triggered it, using clear rules you can understand."
              />
              <div className="mt-7 space-y-3">
                {[
                  'Based on hints used, reflections, and concepts you revisit',
                  'Unrelated topics stay open — no fixed unlock order',
                  'Difficulty adapts to how you are doing this week',
                ].map((line) => (
                  <p key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  title: 'Trace the Call Stack',
                  topic: 'Recursion',
                  difficulty: 'Medium',
                  reason: 'Recommended because you recently struggled with recursion base cases.',
                  active: true,
                },
                {
                  title: 'Longest Unique Window',
                  topic: 'Sliding Window',
                  difficulty: 'Medium',
                  reason: 'Recommended because your sliding-window practice is ready for a fresh challenge.',
                  active: false,
                },
                {
                  title: 'Pair Sum, Three Ways',
                  topic: 'Arrays',
                  difficulty: 'Easy',
                  reason: 'Recommended because you solved this with hashing before. Try the two-pointer approach next.',
                  active: false,
                },
              ].map((rec) => (
                <article
                  key={rec.title}
                  className={`rounded-2xl border p-5 transition ${rec.active ? 'border-accent/35 bg-accent/[0.07] shadow-[0_18px_60px_-30px_rgba(99,102,241,0.55)]' : 'border-white/[0.07] bg-ink-750/70 hover:border-white/[0.12]'}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="chip">{rec.topic}</span>
                        <span className="text-[11px] font-medium text-amber-soft">{rec.difficulty}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-semibold text-white">{rec.title}</h3>
                    </div>
                    {rec.active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-accent-soft">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        For you today
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 flex items-start gap-2 border-t border-white/[0.06] pt-3 text-sm leading-relaxed text-gray-400">
                    <CircleDot className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-soft" aria-hidden="true" />
                    {rec.reason}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ThinkTrace */}
        <section id="thinktrace" className="scroll-mt-24 border-y border-white/[0.06] bg-ink-850/40 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
            <div>
              <SectionIntro
                eyebrow="ThinkTrace"
                title="Your first attempt is data, not a verdict."
                description="ThinkTrace turns your attempt into a timeline: code versions, hints used, errors met, and how your solution changed from first draft to final."
              />
              <div className="mt-6 rounded-xl border border-amber/20 bg-amber/[0.05] p-4">
                <p className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-300">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
                  ThinkTrace highlights learning patterns, hint dependence, and improvement. It does not detect AI use and never labels you.
                </p>
              </div>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: GitBranch, text: 'Code version history' },
                  { icon: RefreshCw, text: 'Replay-style attempt view' },
                  { icon: Layers, text: 'Initial vs final comparison' },
                  { icon: MessageSquareText, text: 'Reflection prompts that ask why' },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-2.5 text-sm text-gray-300">
                    <item.icon className="h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card overflow-hidden p-3 sm:p-5">
              <div className="rounded-2xl border border-white/[0.06] bg-ink-900/80 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">Attempt replay</p>
                    <p className="mt-1 font-display text-sm font-semibold text-white">Recursion · Trace the Call Stack</p>
                  </div>
                  <span className="chip">
                    <GitBranch className="h-3 w-3 text-accent-soft" aria-hidden="true" />
                    3 versions
                  </span>
                </div>

                <ol className="relative mt-6 space-y-5 border-l border-white/[0.09] pl-6">
                  {[
                    { time: '09:14', title: 'First attempt', text: 'Base case returns 1 instead of 0. Stack keeps growing.', tone: 'bg-coral' },
                    { time: '09:21', title: 'Hint 1 opened', text: 'Conceptual nudge: what should stop the chain?', tone: 'bg-amber' },
                    { time: '09:24', title: 'Base case corrected', text: 'n == 0 now returns 0. Stack trace terminates cleanly.', tone: 'bg-mint' },
                    { time: '09:31', title: 'Final solution', text: 'Simplified the helper and wrote a clearer stop condition.', tone: 'bg-accent' },
                  ].map((event) => (
                    <li key={event.time} className="relative">
                      <span className={`absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-ink-900 ${event.tone}`} aria-hidden="true" />
                      <div className="flex flex-wrap items-baseline gap-x-2.5">
                        <span className="font-mono text-[11px] text-gray-500">{event.time}</span>
                        <span className="text-sm font-semibold text-white">{event.title}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-gray-400">{event.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-coral/20 bg-coral/[0.04] p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-coral-soft">Version 1 · first draft</p>
                    <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-5 text-gray-300">
                      <code>{'if (n == 0)\n    return 1;\nreturn n + sum(n - 1);'}</code>
                    </pre>
                  </div>
                  <div className="rounded-xl border border-mint/20 bg-mint/[0.04] p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-mint-soft">Version 3 · final</p>
                    <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-5 text-gray-300">
                      <code>{'if (n == 0)\n    return 0;\nreturn n + sum(n - 1);'}</code>
                    </pre>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-gray-500">What changed? You fixed the stopping condition.</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-mint-soft">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Learning signal: clearer
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Community & leaderboard */}
        <section id="community" className="scroll-mt-24 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-16">
            <div>
              <SectionIntro
                eyebrow="Community & leaderboard"
                title="Growth is personal. Community makes it stick."
                description="Share a reflection, celebrate a badge, or ask a question about an approach. Then see progress in a leaderboard that does not reward solve count alone."
              />
              <div className="mt-7 space-y-3">
                {[
                  { icon: Users, title: 'Share the thinking, not just the win', text: 'Reflections and “what I got wrong” posts are first-class.' },
                  { icon: Trophy, title: 'Circles, not a global rank', text: 'Compare with people at a similar stage. Beginners are not ranked against veterans.' },
                  { icon: BarChart3, title: 'Five ways to be consistent', text: 'XP, quests, consistency, skill growth, and independence each tell a different story.' },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.035] text-accent-soft">
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-gray-400">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="surface-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gray-500">Sample community view</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">Momentum circle · Building rhythm</h3>
                  </div>
                  <span className="chip">By consistency, not solve count</span>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">
                        <th className="py-2.5 pr-3 font-medium">Practitioner</th>
                        <th className="px-3 py-2.5 font-medium">XP</th>
                        <th className="px-3 py-2.5 font-medium">Quests</th>
                        <th className="px-3 py-2.5 font-medium">Consistency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {[
                        { name: 'Maya R.', xp: '2,140', quests: '16', streak: '11 days' },
                        { name: 'Arjun K.', xp: '2,050', quests: '18', streak: '9 days' },
                        { name: 'You', xp: '1,840', quests: '14', streak: '4 days' },
                        { name: 'Lena C.', xp: '1,780', quests: '13', streak: '6 days' },
                      ].map((row) => (
                        <tr key={row.name} className={row.name === 'You' ? 'bg-accent/[0.08]' : ''}>
                          <td className="py-3 pr-3 font-medium text-gray-200">{row.name}</td>
                          <td className="px-3 py-3 font-mono text-xs text-gray-300">{row.xp}</td>
                          <td className="px-3 py-3 font-mono text-xs text-gray-300">{row.quests}</td>
                          <td className="px-3 py-3 text-xs text-mint-soft">{row.streak}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-gray-500">
                  Illustrative sample. Your real leaderboard will live inside your own circle.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="surface-card p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber/25 bg-amber/10 text-amber-soft">
                      <Trophy className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-white">Achievement shared</p>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">
                    “Finally understood why my recursion never stopped. The base case was doing too much.”
                  </p>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-soft">Recursion Rookie · earned today</p>
                </div>
                <div className="surface-card p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-mint/25 bg-mint/10 text-mint-soft">
                      <Brain className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-white">A question worth asking</p>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">
                    “When would you choose a hash map over sorting first? I can get O(n), but sorting felt simpler to reason about.”
                  </p>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-gray-500">Hashing · 6 thoughtful replies</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-accent/20 bg-ink-750 px-6 py-14 text-center shadow-[0_40px_120px_-50px_rgba(99,102,241,0.65)] sm:px-12 sm:py-20">
            <div className="absolute inset-0 bg-hero-glow" aria-hidden="true" />
            <div className="absolute inset-0 bg-grid-faint bg-[size:42px_42px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
            <div className="relative mx-auto max-w-2xl">
              <p className="eyebrow mb-4">Your next step is small on purpose</p>
              <h2 className="text-balance font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
                One problem. One day.
                <span className="block text-accent-soft">One step better.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-gray-400">
                Create your account, take a short starting assessment, and meet the problem that fits where you are today.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link to="/register" className="btn-primary h-12 px-6 text-[15px]">
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/login" className="btn-secondary h-12 px-6 text-[15px]">
                  I already have an account
                </Link>
              </div>
              <p className="mt-5 text-xs text-gray-500">No credit card. No fake streak pressure. Just deliberate practice.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-ink-950/60">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500">
                Practice smarter. Understand deeper. Build your coding independence one problem at a time.
              </p>
              <div className="mt-5">
                <BackendStatus variant="compact" />
              </div>
            </div>

            <FooterColumn
              title="Practice"
              links={[
                { to: '/dashboard', label: 'Dashboard' },
                { to: '/practice', label: 'Practice Arena' },
                { to: '/daily-quest', label: 'Daily Quest' },
                { to: '/skill-tree', label: 'Skill Tree' },
              ]}
            />
            <FooterColumn
              title="Learning lab"
              links={[
                { to: '/thinktrace', label: 'ThinkTrace' },
                { to: '/optimization', label: 'Optimization Arena' },
                { to: '/memory', label: 'Algorithm Memory' },
                { to: '/analytics', label: 'Analytics' },
              ]}
            />
            <FooterColumn
              title="Community"
              links={[
                { to: '/community', label: 'Community feed' },
                { to: '/leaderboard', label: 'Momentum circles' },
                { to: '/profile', label: 'Your profile' },
                { to: '/login', label: 'Sign in' },
              ]}
            />
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} DevTrack. Built for deliberate practice.</p>
            <div className="flex flex-wrap items-center gap-3">
              <DemoBadge kind="prototype" label="Practice features are prototypes" />
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                React · FastAPI · PostgreSQL
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function FooterColumn({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-500">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.to} className="text-sm text-gray-400 transition hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
