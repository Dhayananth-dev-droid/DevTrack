import { cloneMock, mockDelay } from './mockUtils'
import { OPTIMIZATION_CASES } from '../mocks/optimization'
import type { OptimizationCase } from '../types'

export const optimizationService = {
  async getCases(): Promise<OptimizationCase[]> {
    await mockDelay(220)
    return cloneMock(OPTIMIZATION_CASES)
  },

  async getCaseById(id: string): Promise<OptimizationCase | null> {
    await mockDelay(160)
    const found = OPTIMIZATION_CASES.find((item) => item.id === id)
    return found ? cloneMock(found) : null
  },
}
