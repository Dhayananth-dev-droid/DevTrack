import { apiClient, isApiConfigured } from './client'
import type { BackendStatus } from '../types'

async function probe(path: '/health' | '/db-health'): Promise<boolean> {
  if (!isApiConfigured) return false
  try {
    const response = await apiClient.get(path, { timeout: 5_000 })
    return response.status >= 200 && response.status < 300
  } catch {
    return false
  }
}

export const systemService = {
  async getStatus(): Promise<BackendStatus> {
    if (!isApiConfigured) {
      return { api: 'offline', database: 'offline', checkedAt: new Date().toISOString() }
    }
    const [apiOnline, databaseOnline] = await Promise.all([probe('/health'), probe('/db-health')])
    return {
      api: apiOnline ? 'online' : 'offline',
      database: databaseOnline ? 'online' : 'offline',
      checkedAt: new Date().toISOString(),
    }
  },
}
