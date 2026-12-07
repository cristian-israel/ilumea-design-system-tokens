import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import type { AppBuildInfo, AppUpdateConfig, AppUpdateContextValue } from './types'
import {
  APP_UPDATE_CHANNEL_NAME,
  fetchRemoteBuildInfo,
  isStaleChunkError,
  isValidBuildInfo,
  readInjectedBuildInfo,
  readSharedLastCheckAt,
  writeSharedLastCheckAt,
} from './version-utils'

type CheckReason = 'boot' | 'focus' | 'route' | 'interval' | 'manual' | 'chunk-error'

type BroadcastMessage =
  | { type: 'update-available'; remote: AppBuildInfo }
  | { type: 'force-reload' }

const DEFAULT_VERSION_URL = '/version.json'
const DEFAULT_FOCUS_COOLDOWN_MS = 20_000
const DEFAULT_ROUTE_COOLDOWN_MS = 120_000
const DEFAULT_VISIBLE_FALLBACK_INTERVAL_MS = 20 * 60 * 1000
const BOOT_DEDUP_COOLDOWN_MS = 5_000

const AppUpdateContext = createContext<AppUpdateContextValue | null>(null)

function isViteDevEnvironment(): boolean {
  try {
    const meta = import.meta as ImportMeta & { env?: { DEV?: boolean } }
    return Boolean(meta.env?.DEV)
  } catch {
    return false
  }
}

export function AppUpdateProvider({
  children,
  currentPath,
  config,
}: {
  children: ReactNode
  currentPath?: string
  config?: AppUpdateConfig | false
}) {
  const resolvedConfig: AppUpdateConfig = config === false ? { enabled: false } : (config ?? {})

  const current = useMemo<AppBuildInfo | null>(() => {
    if (resolvedConfig.current !== undefined) return resolvedConfig.current
    return readInjectedBuildInfo()
  }, [resolvedConfig.current])

  const versionUrl = resolvedConfig.versionUrl ?? DEFAULT_VERSION_URL
  const focusCooldownMs = resolvedConfig.focusCooldownMs ?? DEFAULT_FOCUS_COOLDOWN_MS
  const routeCheckCooldownMs = resolvedConfig.routeCheckCooldownMs ?? DEFAULT_ROUTE_COOLDOWN_MS
  const visibleFallbackIntervalMs =
    resolvedConfig.visibleFallbackIntervalMs ?? DEFAULT_VISIBLE_FALLBACK_INTERVAL_MS
  const showVersionInShell = resolvedConfig.showVersionInShell ?? true
  const tabTitleMode = resolvedConfig.tabTitleMode ?? 'prefix'
  const updateTabTitle = resolvedConfig.updateTabTitle ?? 'Atualização'

  const monitoringEnabled = useMemo(() => {
    if (config === false || resolvedConfig.enabled === false) return false
    if (!current) return false
    if (resolvedConfig.enabled === true) return true
    if (isViteDevEnvironment() && !resolvedConfig.enableInDev) return false
    return true
  }, [config, current, resolvedConfig.enableInDev, resolvedConfig.enabled])

  const [remote, setRemote] = useState<AppBuildInfo | null>(null)
  const [hasUpdate, setHasUpdate] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(() => readSharedLastCheckAt())

  const inFlightRef = useRef<Promise<AppBuildInfo | null> | null>(null)
  const lastCheckedAtRef = useRef<number | null>(lastCheckedAt)
  const channelRef = useRef<BroadcastChannel | null>(null)
  const currentRef = useRef<AppBuildInfo | null>(current)
  const hasUpdateRef = useRef(hasUpdate)

  currentRef.current = current
  hasUpdateRef.current = hasUpdate

  const postBroadcast = useCallback((message: BroadcastMessage) => {
    try {
      channelRef.current?.postMessage(message)
    } catch {
      // Canal indisponível ou fechado
    }
  }, [])

  const applyDetectedUpdate = useCallback(
    (nextRemote: AppBuildInfo, shouldBroadcast: boolean) => {
      setRemote(nextRemote)
      setHasUpdate(true)
      if (shouldBroadcast) {
        postBroadcast({ type: 'update-available', remote: nextRemote })
      }
    },
    [postBroadcast],
  )

  useEffect(() => {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return

    let channel: BroadcastChannel | null = null
    try {
      channel = new BroadcastChannel(APP_UPDATE_CHANNEL_NAME)
      channelRef.current = channel

      channel.onmessage = (event: MessageEvent<unknown>) => {
        const data = event.data as Partial<BroadcastMessage> | null
        if (!data || typeof data !== 'object') return

        if (data.type === 'force-reload') {
          window.location.reload()
          return
        }

        if (data.type === 'update-available' && isValidBuildInfo(data.remote)) {
          const activeCurrent = currentRef.current
          if (!activeCurrent || data.remote.buildId !== activeCurrent.buildId) {
            setRemote(data.remote)
            setHasUpdate(true)
          }
        }
      }
    } catch {
      channelRef.current = null
    }

    return () => {
      channelRef.current = null
      try {
        channel?.close()
      } catch {
        // Ignora erro ao fechar canal
      }
    }
  }, [])

  const runCheck = useCallback(
    async (reason: CheckReason, force = false): Promise<AppBuildInfo | null> => {
      if (typeof window === 'undefined') return null
      if (inFlightRef.current) return inFlightRef.current

      const bypassCooldown = force || reason === 'manual' || reason === 'chunk-error'
      if (!bypassCooldown) {
        const sharedLastCheck = Math.max(
          lastCheckedAtRef.current ?? 0,
          readSharedLastCheckAt() ?? 0,
        )
        const cooldown =
          reason === 'boot'
            ? BOOT_DEDUP_COOLDOWN_MS
            : reason === 'focus'
              ? focusCooldownMs
              : reason === 'route'
                ? routeCheckCooldownMs
                : Math.max(visibleFallbackIntervalMs - 1_000, 0)

        if (sharedLastCheck > 0 && Date.now() - sharedLastCheck < cooldown) {
          return null
        }
      }

      const task = (async () => {
        setIsChecking(true)
        try {
          const fetched = await fetchRemoteBuildInfo(versionUrl, { force: bypassCooldown })
          const now = Date.now()
          lastCheckedAtRef.current = now
          setLastCheckedAt(now)
          writeSharedLastCheckAt(now)

          const activeCurrent = currentRef.current
          if (fetched && activeCurrent && fetched.buildId !== activeCurrent.buildId) {
            applyDetectedUpdate(fetched, true)
          } else if (reason === 'chunk-error' && !fetched && activeCurrent) {
            // Se um chunk falhou mas o manifesto não pôde ser lido, ainda sinaliza ao usuário.
            setHasUpdate(true)
          }

          return fetched
        } finally {
          setIsChecking(false)
          inFlightRef.current = null
        }
      })()

      inFlightRef.current = task
      return task
    },
    [
      applyDetectedUpdate,
      focusCooldownMs,
      routeCheckCooldownMs,
      versionUrl,
      visibleFallbackIntervalMs,
    ],
  )

  const checkNow = useCallback(
    (options?: { force?: boolean }) => runCheck('manual', options?.force ?? true),
    [runCheck],
  )

  const reloadApp = useCallback(
    (options?: { broadcast?: boolean }) => {
      if (typeof window === 'undefined') return
      if (options?.broadcast ?? true) {
        postBroadcast({ type: 'force-reload' })
      }
      window.location.reload()
    },
    [postBroadcast],
  )

  const simulateUpdate = useCallback(
    (mockRemote?: Partial<AppBuildInfo>) => {
      const baseVersion = mockRemote?.version ?? currentRef.current?.version ?? '0.1.0'
      const simulated: AppBuildInfo = {
        version: baseVersion,
        buildId: mockRemote?.buildId ?? `sim-${Math.random().toString(36).slice(2, 9)}`,
        builtAt: mockRemote?.builtAt ?? new Date().toISOString(),
      }
      applyDetectedUpdate(simulated, true)
    },
    [applyDetectedUpdate],
  )

  const clearSimulatedUpdate = useCallback(() => {
    setRemote(null)
    setHasUpdate(false)
  }, [])

  // Gatilhos orientados a eventos reais (boot, retorno à aba, reconexão, erro de chunk e fallback visível)
  useEffect(() => {
    if (!monitoringEnabled || typeof window === 'undefined') return

    void runCheck('boot')

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !hasUpdateRef.current) {
        void runCheck('focus')
      }
    }

    const handleOnline = () => {
      if (document.visibilityState === 'visible' && !hasUpdateRef.current) {
        void runCheck('focus')
      }
    }

    const handleVitePreloadError = () => {
      void runCheck('chunk-error', true)
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isStaleChunkError(event.reason)) {
        void runCheck('chunk-error', true)
      }
    }

    const intervalId =
      visibleFallbackIntervalMs > 0
        ? window.setInterval(() => {
            if (document.visibilityState === 'visible' && !hasUpdateRef.current) {
              void runCheck('interval')
            }
          }, visibleFallbackIntervalMs)
        : null

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('online', handleOnline)
    window.addEventListener('vite:preloadError', handleVitePreloadError)
    window.addEventListener('unhandledrejection', handleUnhandledRejection)

    return () => {
      if (intervalId !== null) window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('vite:preloadError', handleVitePreloadError)
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
    }
  }, [monitoringEnabled, runCheck, visibleFallbackIntervalMs])

  // Revalidação passiva ao trocar de rota na shell (respeitando routeCheckCooldownMs = 2 min)
  const previousPathRef = useRef<string | undefined>(currentPath)
  useEffect(() => {
    const prev = previousPathRef.current
    previousPathRef.current = currentPath

    if (!monitoringEnabled || prev === undefined || prev === currentPath) return
    if (hasUpdateRef.current) return
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return

    void runCheck('route')
  }, [currentPath, monitoringEnabled, runCheck])

  // Gerenciamento centralizado e reversível do título da aba (document.title)
  const baseTitleRef = useRef<string>('')
  const applyingTitleRef = useRef(false)

  useEffect(() => {
    if (typeof document === 'undefined' || tabTitleMode === false) return

    const prefix = `↻ ${updateTabTitle} · `

    const stripPrefix = (rawTitle: string) =>
      rawTitle.startsWith(prefix) ? rawTitle.slice(prefix.length) : rawTitle

    if (!hasUpdate) {
      if (baseTitleRef.current) {
        applyingTitleRef.current = true
        document.title =
          tabTitleMode === 'replace' ? baseTitleRef.current : stripPrefix(document.title)
        applyingTitleRef.current = false
      }
      return
    }

    const applyUpdateTitle = () => {
      if (applyingTitleRef.current) return
      const currentDocTitle = document.title

      if (tabTitleMode === 'replace') {
        if (currentDocTitle !== updateTabTitle) {
          baseTitleRef.current = currentDocTitle
          applyingTitleRef.current = true
          document.title = updateTabTitle
          applyingTitleRef.current = false
        }
        return
      }

      if (!currentDocTitle.startsWith(prefix)) {
        baseTitleRef.current = currentDocTitle
        applyingTitleRef.current = true
        document.title = `${prefix}${currentDocTitle}`
        applyingTitleRef.current = false
      }
    }

    applyUpdateTitle()

    const titleElement = document.querySelector('title')
    if (!titleElement || typeof MutationObserver === 'undefined') return

    const observer = new MutationObserver(() => {
      applyUpdateTitle()
    })
    observer.observe(titleElement, { childList: true, characterData: true, subtree: true })

    return () => {
      observer.disconnect()
    }
  }, [hasUpdate, tabTitleMode, updateTabTitle])

  const value = useMemo<AppUpdateContextValue>(
    () => ({
      current,
      remote,
      hasUpdate,
      isChecking,
      lastCheckedAt,
      showVersionInShell,
      checkNow,
      reloadApp,
      simulateUpdate,
      clearSimulatedUpdate,
    }),
    [
      checkNow,
      clearSimulatedUpdate,
      current,
      hasUpdate,
      isChecking,
      lastCheckedAt,
      reloadApp,
      remote,
      showVersionInShell,
      simulateUpdate,
    ],
  )

  return <AppUpdateContext.Provider value={value}>{children}</AppUpdateContext.Provider>
}

export function useOptionalAppUpdate(): AppUpdateContextValue | null {
  return useContext(AppUpdateContext)
}

export function useAppUpdate(): AppUpdateContextValue {
  const ctx = useContext(AppUpdateContext)
  if (!ctx) {
    throw new Error('useAppUpdate deve ser usado dentro de AppUpdateProvider / AppKitProvider')
  }
  return ctx
}

