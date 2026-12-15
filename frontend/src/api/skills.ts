import { cloneMock, mockDelay } from './mockUtils'
import { SKILL_INDICATORS, SKILL_NODES } from '../mocks/skills'
import type { SkillIndicator, SkillNode } from '../types'

export const skillService = {
  async getSkillTree(): Promise<SkillNode[]> {
    await mockDelay(200)
    return cloneMock(SKILL_NODES)
  },

  async getSkillIndicators(): Promise<SkillIndicator[]> {
    await mockDelay(160)
    return cloneMock(SKILL_INDICATORS)
  },
}
