import { AxiosError } from 'axios'

interface ValidationIssue {
  loc?: Array<string | number>
  msg?: string
}

type ErrorData = {
  detail?: string | ValidationIssue[]
  message?: string
}

export interface ApiErrorInfo {
  message: string
  status?: number
  field?: 'username' | 'email' | 'password'
}

export function getApiErrorInfo(error: unknown, fallback = 'Something went wrong. Please try again.'): ApiErrorInfo {
  if (!(error instanceof AxiosError)) {
    if (error instanceof Error && error.message) return { message: error.message }
    return { message: fallback }
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return { message: 'The backend took too long to answer. Check that it is running and try again.' }
    }
    return {
      message: 'Cannot reach the backend. Check that the API is running and VITE_API_BASE_URL is correct.',
    }
  }

  const status = error.response.status
  const data = (error.response.data ?? {}) as ErrorData
  const detail = data.detail

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]
    const rawField = first.loc?.filter((part) => typeof part === 'string').pop()
    const field = rawField === 'username' || rawField === 'email' || rawField === 'password' ? rawField : undefined
    const message = first.msg ? toSentence(first.msg) : fallback
    return { message, status, field }
  }

  if (typeof detail === 'string' && detail.trim()) {
    const lower = detail.toLowerCase()
    const field = lower.includes('username') ? 'username' : lower.includes('email') ? 'email' : undefined
    return { message: toSentence(detail), status, field }
  }

  if (typeof data.message === 'string' && data.message.trim()) {
    return { message: toSentence(data.message), status }
  }

  return { message: fallback, status }
}

function toSentence(value: string): string {
  const trimmed = value.trim()
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export function getLoginErrorMessage(error: unknown): string {
  const info = getApiErrorInfo(error)
  if (info.status === 401 || info.status === 400 || info.status === 422) {
    return 'That email and password do not match. Check them and try again.'
  }
  return info.message
}
