export const LEADERBOARD_CIRCLES = ['First steps', 'Building rhythm', 'Deep practice'] as const

/** Circles keep beginners away from veterans. Only compare inside your own circle. */
export function getCircleForXp(xp: number): string {
  if (xp < 600) return 'First steps'
  if (xp < 2500) return 'Building rhythm'
  return 'Deep practice'
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return 'Recently'
  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(then))
}
