import type { CSSProperties } from 'react'

export const CHART_COLORS = {
  accent: '#818CF8',
  accentStrong: '#6366F1',
  mint: '#22C55E',
  mintSoft: '#4ADE80',
  amber: '#F59E0B',
  amberSoft: '#FBBF24',
  coral: '#F87171',
  sky: '#38BDF8',
  slate: '#64748B',
  grid: 'rgba(255,255,255,0.06)',
  tick: '#9CA3AF',
}

export const chartTooltipStyle: CSSProperties = {
  backgroundColor: '#0B1020',
  border: '1px solid rgba(255,255,255,0.10)',
  borderRadius: '12px',
  boxShadow: '0 18px 40px -18px rgba(0,0,0,0.85)',
  fontSize: '12px',
  padding: '10px 12px',
}

export const chartTooltipLabelStyle: CSSProperties = {
  color: '#F3F4F6',
  fontWeight: 600,
  marginBottom: '4px',
}

export const chartTooltipItemStyle: CSSProperties = {
  color: '#D1D5DB',
  fontSize: '12px',
}

export const chartTick = { fill: CHART_COLORS.tick, fontSize: 11 }

export const chartLegendStyle: CSSProperties = {
  fontSize: '11px',
  paddingTop: '10px',
}

export function formatChartDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)
}

export function formatChartDayLong(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(date)
}
