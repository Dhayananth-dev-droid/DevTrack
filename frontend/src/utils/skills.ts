import type { SkillState } from '../types'

export const SKILL_STATE_META: Record<
  SkillState,
  {
    label: string
    dot: string
    pill: string
    node: string
    text: string
    subtext: string
  }
> = {
  mastered: {
    label: 'Mastered',
    dot: 'bg-mint',
    pill: 'border-mint/25 bg-mint/10 text-mint-soft',
    node: 'border-mint/25 bg-[#10261E]',
    text: 'text-white',
    subtext: 'text-mint-soft',
  },
  'suggested-next': {
    label: 'Suggested next',
    dot: 'bg-amber',
    pill: 'border-amber/30 bg-amber/10 text-amber-soft',
    node: 'border-amber/45 bg-[#241C0F] shadow-[0_0_28px_-12px_rgba(245,158,11,0.55)]',
    text: 'text-white',
    subtext: 'text-amber-soft',
  },
  learning: {
    label: 'Learning',
    dot: 'bg-accent',
    pill: 'border-accent/30 bg-accent/10 text-accent-soft',
    node: 'border-accent/40 bg-[#171B38]',
    text: 'text-white',
    subtext: 'text-accent-soft',
  },
  available: {
    label: 'Available',
    dot: 'bg-sky-400',
    pill: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
    node: 'border-white/[0.12] bg-ink-800',
    text: 'text-gray-100',
    subtext: 'text-sky-300',
  },
  locked: {
    label: 'Locked',
    dot: 'bg-gray-600',
    pill: 'border-white/[0.07] bg-white/[0.03] text-gray-400',
    node: 'border-white/[0.06] bg-ink-900/60',
    text: 'text-gray-400',
    subtext: 'text-gray-600',
  },
}

export const SKILL_STATE_ORDER: SkillState[] = ['mastered', 'learning', 'suggested-next', 'available', 'locked']
