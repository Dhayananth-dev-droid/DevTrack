import { cloneMock, mockDelay } from './mockUtils'
import { MEMORY_CONCEPTS, REVISION_CHALLENGES, REVISIT_QUESTIONS, WEAK_TOPICS } from '../mocks/memory'
import type { MemoryConcept, RevisionChallenge, RevisitQuestion, WeakTopic } from '../types'

export interface MemoryData {
  concepts: MemoryConcept[]
  challenges: RevisionChallenge[]
  revisit: RevisitQuestion[]
  weakTopics: WeakTopic[]
}

export const memoryService = {
  async getMemoryData(): Promise<MemoryData> {
    await mockDelay(230)
    return cloneMock({
      concepts: MEMORY_CONCEPTS,
      challenges: REVISION_CHALLENGES,
      revisit: REVISIT_QUESTIONS,
      weakTopics: WEAK_TOPICS,
    })
  },
}
