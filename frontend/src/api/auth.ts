import { apiClient, isApiConfigured } from './client'
import type { LoginResponse, RegisterPayload, RegisterResponse } from '../types'

function ensureConfigured(): void {
  if (!isApiConfigured) {
    throw new Error('Backend URL is not configured. Set VITE_API_BASE_URL and rebuild the app.')
  }
}

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    ensureConfigured()
    const { data } = await apiClient.post<RegisterResponse>('/register', payload, {
      headers: { 'Content-Type': 'application/json' },
    })
    return data
  },

  /**
   * FastAPI's OAuth2 password form expects `username` (the account email) and `password`
   * as application/x-www-form-urlencoded fields. Never send JSON to /login.
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    ensureConfigured()
    const form = new URLSearchParams()
    form.set('username', email)
    form.set('password', password)

    const { data } = await apiClient.post<LoginResponse>('/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data
  },
}
