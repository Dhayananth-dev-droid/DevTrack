import { cloneMock, mockDelay } from './mockUtils'
import { COMEBACK_QUEST, DIFFICULTY_ADAPTATION, QUEST_HISTORY, TODAYS_QUEST } from '../mocks/quests'
import type { Quest, QuestHistoryItem } from '../types'

export interface ComebackInfo {
  title: string
  description: string
  minutes: number
  href: string
}

export interface AdaptationInfo {
  label: string
  summary: string
  next: string
}

export const questService = {
  async getTodayQuest(): Promise<Quest> {
    await mockDelay(180)
    return cloneMock(TODAYS_QUEST)
  },

  async getQuestHistory(): Promise<QuestHistoryItem[]> {
    await mockDelay(140)
    return cloneMock(QUEST_HISTORY)
  },

  async getComebackQuest(): Promise<ComebackInfo> {
    return cloneMock(COMEBACK_QUEST)
  },

  async getDifficultyAdaptation(): Promise<AdaptationInfo> {
    return cloneMock(DIFFICULTY_ADAPTATION)
  },
}
