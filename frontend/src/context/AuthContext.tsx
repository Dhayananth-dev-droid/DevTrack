import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '../api/auth'
import { userService } from '../api/users'
import type { RegisterPayload, RegisterResponse, User } from '../types'
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../utils/storage'

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (payload: RegisterPayload) => Promise<RegisterResponse>
  logout: () => void
  refreshProfile: () => Promise<User | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredToken()))

  // Restore a session on reload: the stored JWT is checked with the real /profile endpoint.
  useEffect(() => {
    let cancelled = false
    const stored = getStoredToken()

    if (!stored) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    userService
      .getProfile()
      .then((profile) => {
        if (cancelled) return
        setUser(profile)
        setToken(stored)
      })
      .catch(() => {
        if (cancelled) return
        clearStoredToken()
        setUser(null)
        setToken(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // The Axios client broadcasts this after it clears an expired or invalid token.
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setToken(null)
      setIsLoading(false)
    }
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const result = await authService.login(email, password)
    setStoredToken(result.access_token)
    setToken(result.access_token)

    try {
      const profile = await userService.getProfile()
      setUser(profile)
      return profile
    } catch (error) {
      clearStoredToken()
      setToken(null)
      setUser(null)
      throw error
    }
  }, [])

  const register = useCallback(async (payload: RegisterPayload): Promise<RegisterResponse> => {
    return authService.register(payload)
  }, [])

  const logout = useCallback(() => {
    clearStoredToken()
    setUser(null)
    setToken(null)
  }, [])

  const refreshProfile = useCallback(async (): Promise<User | null> => {
    if (!getStoredToken()) return null
    try {
      const profile = await userService.getProfile()
      setUser(profile)
      return profile
    } catch {
      return null
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, token, isLoading, login, register, logout, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
