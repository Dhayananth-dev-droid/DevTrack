import { cloneMock, mockDelay } from './mockUtils'
import { LANGUAGES } from '../constants/languages'
import { PROBLEMS, findProblem } from '../mocks/problems'
import type { Difficulty, LanguageOption, PracticeFilters, Problem } from '../types'

/**
 * questionService is the swap point for a future real questions API.
 * There is no questions endpoint today, so every method returns demo data.
 */
export const questionService = {
  async getLanguages(): Promise<LanguageOption[]> {
    return cloneMock(LANGUAGES)
  },

  async getProblems(filters: PracticeFilters = {}): Promise<Problem[]> {
    await mockDelay(160)
    const topic = filters.topic?.toLowerCase()
    const difficulty = filters.difficulty && filters.difficulty !== 'All' ? filters.difficulty : undefined
    return cloneMock(
      PROBLEMS.filter((problem) => {
        const matchesTopic = !topic || problem.topics.some((item) => item.toLowerCase() === topic)
        const matchesDifficulty = !difficulty || problem.difficulty === (difficulty as Difficulty)
        return matchesTopic && matchesDifficulty
      }),
    )
  },

  async getProblemBySlug(slug: string): Promise<Problem | null> {
    await mockDelay(180)
    const problem = findProblem(slug)
    return problem ? cloneMock(problem) : null
  },

  async getDefaultProblem(): Promise<Problem> {
    await mockDelay(140)
    return cloneMock(PROBLEMS[0])
  },
}
