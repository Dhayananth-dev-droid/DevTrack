import { apiClient, isApiConfigured } from './client'
import type { ProfileResponse, User } from '../types'

export const userService = {
  /** GET /profile is protected. The Bearer token is attached by the shared Axios client. */
  async getProfile(): Promise<User> {
    if (!isApiConfigured) {
      throw new Error('Backend URL is not configured. Set VITE_API_BASE_URL and rebuild the app.')
    }
    const { data } = await apiClient.get<ProfileResponse>('/profile')
    return data.profile
  },
}
