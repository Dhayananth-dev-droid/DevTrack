import type { Language, ProblemTestCase, SubmissionResult } from '../types'

export class ExecutionUnavailableError extends Error {
  constructor() {
    super('Code execution is not connected. Judge0 CE will power Run and Submit later, so no code was executed.')
    this.name = 'ExecutionUnavailableError'
  }
}

/**
 * There is no execution endpoint yet. These methods intentionally refuse to fake a compiler.
 * The UI keeps Run and Submit disabled in demo mode, and calls nothing here.
 */
export const submissionService = {
  async runSolution(_problemSlug: string, _language: Language, _code: string, _testCases: ProblemTestCase[]): Promise<SubmissionResult> {
    throw new ExecutionUnavailableError()
  },

  async submitSolution(_problemSlug: string, _language: Language, _code: string): Promise<SubmissionResult> {
    throw new ExecutionUnavailableError()
  },
}
