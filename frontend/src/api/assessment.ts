import { cloneMock } from './mockUtils'
import { ASSESSMENT_QUESTIONS, ASSESSMENT_TRACKS, type AssessmentTrackOption } from '../mocks/assessment'
import type { AssessmentQuestion } from '../types'

export const assessmentService = {
  getTracks(): AssessmentTrackOption[] {
    return cloneMock(ASSESSMENT_TRACKS)
  },

  getQuestions(): AssessmentQuestion[] {
    return cloneMock(ASSESSMENT_QUESTIONS)
  },
}
