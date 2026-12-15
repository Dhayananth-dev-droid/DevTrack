import { toLocalISODate } from '../utils/date'

export function isoDaysAgo(days: number, from: Date = new Date()): string {
  const date = new Date(from)
  date.setDate(date.getDate() - days)
  return toLocalISODate(date)
}

export function isoDaysFromNow(days: number): string {
  return isoDaysAgo(-days)
}

export function hoursAgoISO(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString()
}

export function daysAgoISO(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString()
}

export interface RecentDay {
  date: string
  weekday: string
  weekdayShort: string
  monthDay: string
  daysAgo: number
}

/** Oldest first, ending with today. */
export function getRecentDays(count: number): RecentDay[] {
  const days: RecentDay[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - offset)
    days.push({
      date: toLocalISODate(date),
      weekday: new Intl.DateTimeFormat('en', { weekday: 'long' }).format(date),
      weekdayShort: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(date),
      monthDay: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date),
      daysAgo: offset,
    })
  }
  return days
}
