import { cloneMock } from './mockUtils'
import { getAssistantGuides, getAssistantOpening, getGenericFollowUp, type AssistantGuide } from '../mocks/assistant'

export interface AssistantScript {
  opening: string
  guides: AssistantGuide[]
  followUp: string
}

/** Scripted demo guidance. No AI model is called. */
export const assistantService = {
  getScript(problemSlug: string): AssistantScript {
    return cloneMock({
      opening: getAssistantOpening(problemSlug),
      guides: getAssistantGuides(problemSlug),
      followUp: getGenericFollowUp(),
    })
  },
}
