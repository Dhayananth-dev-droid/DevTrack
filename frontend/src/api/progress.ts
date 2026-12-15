import { cloneMock, mockDelay } from './mockUtils'
import { DASHBOARD_DATA } from '../mocks/dashboard'
import { BADGES } from '../mocks/badges'
import type { BadgeDefinition, DashboardData } from '../types'

export const progressService = {
  async getDashboardData(): Promise<DashboardData> {
    await mockDelay(320)
    return cloneMock(DASHBOARD_DATA)
  },

  async getBadgeDefinitions(): Promise<BadgeDefinition[]> {
    await mockDelay(120)
    return cloneMock(BADGES)
  },
}
