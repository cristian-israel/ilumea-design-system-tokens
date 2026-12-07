import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { normalizePath } from '../navigation/is-active'
import { PreloaderOverlay } from './preloader-overlay'
import {
  PRELOADER_BOOT_ID,
  type PreloaderController,
  type PreloaderError,
  type PreloaderFinishOptions,
  type PreloaderProviderProps,
  type PreloaderState,
} from './types'

const PreloaderContext = createContext<PreloaderController | null>(null)

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getPathOnly(target: string) {
  const qIndex = target.indexOf('?')
  const hIndex = target.indexOf('#')
  const cut = Math.min(
    qIndex === -1 ? target.length : qIndex,
    hIndex === -1 ? target.length : hIndex,
  )
  return normalizePath(target.slice(0, cut) || '/')
}

type FinishIntent = {
  redirectTo?: string
  replace: boolean
}

export function PreloaderProvider({
  children,
  onNavigate,
  currentPath,
  initialActive = true,
  enabled = true,
  brand,
  brandName = 'Ilumea',
  defaultMessage = 'Conferindo autenticação...',
  minDurationMs = 320,
  timeoutMs = 12000,
  onRetry,
  bootElementId = PRELOADER_BOOT_ID,
}: PreloaderProviderProps) {
  const [state, setState] = useState<PreloaderState>(
    initialActive && enabled ? 'active' : 'idle',
  )
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled
  const [pendingKeys, setPendingKeys] = useState<string[]>([])
  const [message, setMessageState] = useState<string | undefined>(defaultMessage)
  const [error, setError] = useState<PreloaderError | null>(null)

  const holdsRef = useRef<Map<string, string | undefined>>(new Map())
  const globalMessageRef = useRef<string | undefined>(defaultMessage)
  const finishIntentRef = useRef<FinishIntent | null>(null)
  const awaitingRouteRef = useRef<string | null>(null)
  const startedAtRef = useRef<number>(Date.now())
  const retryOverrideRef = useRef<(() => void) | undefined>(undefined)

  const exitTimerRef = useRef<number | null>(null)
  const minTimerRef = useRef<number | null>(null)
  const timeoutTimerRef = useRef<number | null>(null)
  const routeFallbackRef = useRef<number | null>(null)
  const raf1Ref = useRef<number | null>(null)
  const raf2Ref = useRef<number | null>(null)

  const onNavigateRef = useRef(onNavigate)
  onNavigateRef.current = onNavigate
  const currentPathRef = useRef(currentPath)
  currentPathRef.current = currentPath
  const onRetryRef = useRef(onRetry)
  onRetryRef.current = onRetry

  const clearScheduledReveal = useCallback(() => {
    if (exitTimerRef.current != null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (minTimerRef.current != null) {
      window.clearTimeout(minTimerRef.current)
      minTimerRef.current = null
    }
    if (routeFallbackRef.current != null) {
      window.clearTimeout(routeFallbackRef.current)
      routeFallbackRef.current = null
    }
    if (raf1Ref.current != null) {
      window.cancelAnimationFrame(raf1Ref.current)
      raf1Ref.current = null
    }
    if (raf2Ref.current != null) {
      window.cancelAnimationFrame(raf2Ref.current)
      raf2Ref.current = null
    }
  }, [])

  const clearTimeoutGuard = useCallback(() => {
    if (timeoutTimerRef.current != null) {
      window.clearTimeout(timeoutTimerRef.current)
      timeoutTimerRef.current = null
    }
  }, [])

  const syncMessageFromHolds = useCallback(() => {
    const entries = Array.from(holdsRef.current.entries())
    setPendingKeys(entries.map(([key]) => key))
    for (let i = entries.length - 1; i >= 0; i--) {
      const msg = entries[i]?.[1]
      if (msg) {
        setMessageState(msg)
        return
      }
    }
    setMessageState(globalMessageRef.current)
  }, [])

  const performExitAfterMinDuration = useCallback(() => {
    clearScheduledReveal()
    awaitingRouteRef.current = null
    const elapsed = Date.now() - startedAtRef.current
    const waitMs = Math.max(0, minDurationMs - elapsed)

    const startFadeOut = () => {
      clearTimeoutGuard()
      raf1Ref.current = window.requestAnimationFrame(() => {
        raf2Ref.current = window.requestAnimationFrame(() => {
          const reduced = prefersReducedMotion()
          if (reduced) {
            setState('idle')
            finishIntentRef.current = null
            return
          }
          setState('exiting')
          exitTimerRef.current = window.setTimeout(() => {
            setState('idle')
            finishIntentRef.current = null
          }, 220)
        })
      })
    }

    if (waitMs > 0) {
      minTimerRef.current = window.setTimeout(startFadeOut, waitMs)
    } else {
      startFadeOut()
    }
  }, [clearScheduledReveal, clearTimeoutGuard, minDurationMs])

  const tryBeginExit = useCallback(() => {
    const intent = finishIntentRef.current
    if (!intent) return
    if (holdsRef.current.size > 0) return

    if (intent.redirectTo) {
      const target = intent.redirectTo
      const targetPath = getPathOnly(target)
      const current = currentPathRef.current ? normalizePath(currentPathRef.current) : null
      const alreadyThere = current === targetPath

      void onNavigateRef.current?.(target, { replace: intent.replace })

      if (!alreadyThere && current !== null) {
        awaitingRouteRef.current = targetPath
        routeFallbackRef.current = window.setTimeout(() => {
          if (awaitingRouteRef.current === targetPath) {
            performExitAfterMinDuration()
          }
        }, 1500)
        return
      }
    }

    performExitAfterMinDuration()
  }, [performExitAfterMinDuration])

  // Preferência desligada: solta a tela na hora, sem overlay.
  useEffect(() => {
    if (enabled) return
    holdsRef.current.clear()
    finishIntentRef.current = null
    awaitingRouteRef.current = null
    clearScheduledReveal()
    clearTimeoutGuard()
    setPendingKeys([])
    setError(null)
    setState('idle')
  }, [enabled, clearScheduledReveal, clearTimeoutGuard])

  // Handoff sem piscar: remove o preloader estático do index.html assim que o React monta.
  useLayoutEffect(() => {
    if (typeof document === 'undefined' || !bootElementId) return
    document.getElementById(bootElementId)?.remove()
  }, [bootElementId])

  // Libera quando a rota de destino realmente montar.
  useEffect(() => {
    if (!awaitingRouteRef.current || !currentPath) return
    if (normalizePath(currentPath) === awaitingRouteRef.current) {
      performExitAfterMinDuration()
    }
  }, [currentPath, performExitAfterMinDuration])

  // Timeout de segurança para nunca travar a tela.
  useEffect(() => {
    clearTimeoutGuard()
    if (state !== 'active' || timeoutMs <= 0) return

    timeoutTimerRef.current = window.setTimeout(() => {
      clearScheduledReveal()
      awaitingRouteRef.current = null
      finishIntentRef.current = null
      setError({
        message: 'O carregamento demorou mais que o esperado. Tente novamente.',
        isTimeout: true,
      })
      setState('error')
    }, timeoutMs)

    return clearTimeoutGuard
  }, [state, timeoutMs, clearScheduledReveal, clearTimeoutGuard])

  useEffect(() => {
    return () => {
      clearScheduledReveal()
      clearTimeoutGuard()
    }
  }, [clearScheduledReveal, clearTimeoutGuard])

  const activateIfNeeded = useCallback(
    (nextMessage?: string) => {
      clearScheduledReveal()
      awaitingRouteRef.current = null
      retryOverrideRef.current = undefined
      setError(null)
      if (nextMessage !== undefined) {
        globalMessageRef.current = nextMessage
      }
      setState((prev) => {
        if (prev !== 'active') {
          startedAtRef.current = Date.now()
        }
        return 'active'
      })
    },
    [clearScheduledReveal],
  )

  const hold = useCallback(
    (key: string, stepMessage?: string) => {
      if (!enabledRef.current) return
      holdsRef.current.set(key, stepMessage)
      activateIfNeeded()
      syncMessageFromHolds()
    },
    [activateIfNeeded, syncMessageFromHolds],
  )

  const release = useCallback(
    (key: string) => {
      holdsRef.current.delete(key)
      syncMessageFromHolds()
      if (holdsRef.current.size === 0 && finishIntentRef.current) {
        tryBeginExit()
      }
    },
    [syncMessageFromHolds, tryBeginExit],
  )

  const setMessage = useCallback(
    (nextMessage: string, key?: string) => {
      if (key && holdsRef.current.has(key)) {
        holdsRef.current.set(key, nextMessage)
      } else {
        globalMessageRef.current = nextMessage
      }
      syncMessageFromHolds()
    },
    [syncMessageFromHolds],
  )

  const finish = useCallback(
    (options?: PreloaderFinishOptions) => {
      if (!enabledRef.current) {
        holdsRef.current.clear()
        setPendingKeys([])
        setError(null)
        setState('idle')
        if (options?.redirectTo) {
          void onNavigateRef.current?.(options.redirectTo, { replace: options?.replace ?? true })
        }
        return
      }
      if (options?.force) {
        holdsRef.current.clear()
        setPendingKeys([])
      }
      finishIntentRef.current = {
        redirectTo: options?.redirectTo,
        replace: options?.replace ?? true,
      }
      tryBeginExit()
    },
    [tryBeginExit],
  )

  const restart = useCallback(
    (nextMessage?: string) => {
      if (!enabledRef.current) return
      holdsRef.current.clear()
      finishIntentRef.current = null
      globalMessageRef.current = nextMessage ?? defaultMessage
      startedAtRef.current = Date.now()
      activateIfNeeded(nextMessage ?? defaultMessage)
      syncMessageFromHolds()
    },
    [activateIfNeeded, defaultMessage, syncMessageFromHolds],
  )

  const fail = useCallback(
    (errorMessage?: string, retryFn?: () => void) => {
      if (!enabledRef.current) return
      clearScheduledReveal()
      clearTimeoutGuard()
      awaitingRouteRef.current = null
      finishIntentRef.current = null
      retryOverrideRef.current = retryFn
      setError({
        message: errorMessage ?? 'Não foi possível concluir o carregamento.',
        isTimeout: false,
      })
      setState('error')
    },
    [clearScheduledReveal, clearTimeoutGuard],
  )

  const handleRetry = useCallback(() => {
    const customRetry = retryOverrideRef.current
    restart(defaultMessage)
    if (customRetry) {
      customRetry()
    } else {
      onRetryRef.current?.()
    }
  }, [defaultMessage, restart])

  const controller = useMemo<PreloaderController>(
    () => ({
      state,
      visible: enabled && state !== 'idle',
      pendingKeys,
      message,
      error,
      hold,
      release,
      setMessage,
      finish,
      restart,
      fail,
    }),
    [enabled, state, pendingKeys, message, error, hold, release, setMessage, finish, restart, fail],
  )

  return (
    <PreloaderContext.Provider value={controller}>
      {children}
      {enabled ? (
        <PreloaderOverlay
          state={state}
          brand={brand}
          brandName={brandName}
          message={message}
          error={error}
          onRetry={retryOverrideRef.current || onRetry ? handleRetry : undefined}
        />
      ) : null}
    </PreloaderContext.Provider>
  )
}

export function useOptionalPreloader(): PreloaderController | null {
  return useContext(PreloaderContext)
}

export function usePreloader(): PreloaderController {
  const ctx = useContext(PreloaderContext)
  if (!ctx) {
    throw new Error('usePreloader deve ser usado dentro de <PreloaderProvider>.')
  }
  return ctx
}
