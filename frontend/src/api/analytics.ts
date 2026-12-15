import { cloneMock, mockDelay } from './mockUtils'
import { ANALYTICS_DATA } from '../mocks/analytics'
import type { AnalyticsData } from '../types'

export const analyticsService = {
  async getAnalytics(): Promise<AnalyticsData> {
    await mockDelay(280)
    return cloneMock(ANALYTICS_DATA)
  },
}
