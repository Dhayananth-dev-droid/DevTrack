import { cloneMock, mockDelay } from './mockUtils'
import { THINK_TRACE_SESSION } from '../mocks/thinktrace'
import type { ThinkTraceSession } from '../types'

export const thinkTraceService = {
  async getSession(): Promise<ThinkTraceSession> {
    await mockDelay(260)
    return cloneMock(THINK_TRACE_SESSION)
  },
}
