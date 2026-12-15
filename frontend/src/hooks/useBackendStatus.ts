import { useCallback, useEffect, useRef, useState } from 'react'
import { systemService } from '../api/system'
import type { BackendStatus } from '../types'

const INITIAL_STATUS: BackendStatus = { api: 'checking', database: 'checking', checkedAt: null }

export function useBackendStatus(pollMs = 45_000) {
  const [status, setStatus] = useState<BackendStatus>(INITIAL_STATUS)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const requestId = useRef(0)
  const mounted = useRef(true)

  const runCheck = useCallback(async (showSpinner: boolean) => {
    const id = ++requestId.current
    if (showSpinner) setIsRefreshing(true)
    const next = await systemService.getStatus()
    if (mounted.current && id === requestId.current) {
      setStatus(next)
      if (showSpinner) setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    void runCheck(false)
    const timer = window.setInterval(() => void runCheck(false), pollMs)
    return () => {
      mounted.current = false
      window.clearInterval(timer)
    }
  }, [pollMs, runCheck])

  return {
    status,
    isRefreshing,
    refresh: () => void runCheck(true),
  }
}
