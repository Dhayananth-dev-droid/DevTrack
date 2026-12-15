import axios, { AxiosHeaders } from 'axios'
import { AUTH_UNAUTHORIZED_EVENT, clearStoredToken, getStoredToken } from '../utils/storage'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
export const isApiConfigured = API_BASE_URL.length > 0

/**
 * Single Axios instance for the FastAPI backend.
 * - Adds the Bearer token to protected requests.
 * - On 401, clears the token once and sends the user to /login.
 * - Never points at any endpoint that is not part of the documented API.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers)
  const token = getStoredToken()

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  config.headers = headers
  return config
})

let redirectInProgress = false

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error?.response?.status
    const requestUrl: string = error?.config?.url ?? ''
    const isPublicAuthCall = requestUrl.includes('/login') || requestUrl.includes('/register')
    const hadToken = Boolean(getStoredToken())

    // A 401 on a protected call means the session is no longer valid.
    // A 401 from /login is just a wrong password and must not redirect.
    if (status === 401 && hadToken && !isPublicAuthCall) {
      clearStoredToken()
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))

      if (!redirectInProgress && !window.location.pathname.startsWith('/login')) {
        redirectInProgress = true
        const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`)
        window.location.replace(`/login?expired=1&next=${next}`)
      }
    }

    return Promise.reject(error)
  },
)
