import {
  ChartNoAxesCombined,
  Code2,
  Compass,
  GitBranch,
  LayoutDashboard,
  LibraryBig,
  Network,
  Settings,
  Trophy,
  UserRound,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Practice',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/practice', label: 'Practice Arena', icon: Code2 },
      { to: '/daily-quest', label: 'Daily Quest', icon: Compass },
      { to: '/skill-tree', label: 'Skill Tree', icon: Network },
    ],
  },
  {
    label: 'Learning lab',
    items: [
      { to: '/thinktrace', label: 'ThinkTrace', icon: GitBranch },
      { to: '/optimization', label: 'Optimization Arena', icon: Zap },
      { to: '/memory', label: 'Algorithm Memory', icon: LibraryBig },
      { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
    ],
  },
  {
    label: 'Community',
    items: [
      { to: '/community', label: 'Community', icon: Users },
      { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: UserRound },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
]

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items)

export function getPageLabel(pathname: string): string {
  if (pathname.startsWith('/developers/')) return 'Developer profile'
  if (pathname.startsWith('/assessment')) return 'Skill assessment'
  const match = ALL_NAV_ITEMS.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
  return match?.label ?? 'Workspace'
}
