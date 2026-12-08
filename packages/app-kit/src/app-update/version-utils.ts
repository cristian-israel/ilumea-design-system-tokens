import type { AppBuildInfo } from './types'

declare global {
  interface Window {
    __ILUMEA_BUILD_INFO__?: unknown
  }
}

export const APP_UPDATE_CHANNEL_NAME = 'ilumea:app-update:v1'
const LAST_CHECK_STORAGE_KEY = 'ilumea:app-update:last-check:v1'

export function isValidBuildInfo(value: unknown): value is AppBuildInfo {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.buildId === 'string' &&
    candidate.buildId.trim().length > 0 &&
    typeof candidate.version === 'string'
  )
}

export function readInjectedBuildInfo(): AppBuildInfo | null {
  if (typeof window === 'undefined') return null
  const raw = window.__ILUMEA_BUILD_INFO__
  if (!isValidBuildInfo(raw)) return null
  return {
    version: raw.version.trim(),
    buildId: raw.buildId.trim(),
    builtAt: typeof raw.builtAt === 'string' ? raw.builtAt : undefined,
  }
}

export function shortBuildId(buildId: string, length = 7): string {
  return buildId.trim().slice(0, length)
}

export function formatBuildLabel(info: AppBuildInfo | null | undefined): string {
  if (!info) return ''
  const cleanBuild = shortBuildId(info.buildId)
  const cleanVersion = info.version.trim().replace(/^v/i, '')

  if (!cleanVersion || cleanVersion === '0.0.0') {
    return `build ${cleanBuild}`
  }

  return `v${cleanVersion} · ${cleanBuild}`
}

export function formatBuildTooltip(
  current: AppBuildInfo | null,
  remote: AppBuildInfo | null,
  hasUpdate: boolean,
): string {
  const currentLabel = formatBuildLabel(current)
  if (hasUpdate && remote) {
    const remoteBuild = shortBuildId(remote.buildId)
    return currentLabel
      ? `Atual: ${currentLabel} · Nova build: ${remoteBuild}`
      : `Nova build disponível: ${remoteBuild}`
  }
  return currentLabel ? `Versão ${currentLabel}` : 'Versão atual'
}

export async function fetchRemoteBuildInfo(
  versionUrl = '/version.json',
  _options?: { force?: boolean },
): Promise<AppBuildInfo | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null

  try {
    // `no-store` evita 304 com corpo vazio. O Firefox trata essa revalidação como 200 sem JSON.
    const response = await fetch(versionUrl, {
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    })

    if (response.status === 304 || !response.ok) return null

    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.toLowerCase().includes('application/json')) {
      return null
    }

    const text = await response.text()
    if (!text.trim()) return null

    const payload: unknown = JSON.parse(text)
    if (!isValidBuildInfo(payload)) return null

    return {
      version: payload.version.trim(),
      buildId: payload.buildId.trim(),
      builtAt: typeof payload.builtAt === 'string' ? payload.builtAt : undefined,
    }
  } catch {
    return null
  }
}

export function readSharedLastCheckAt(): number | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(LAST_CHECK_STORAGE_KEY)
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  } catch {
    return null
  }
}

export function writeSharedLastCheckAt(timestamp: number): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LAST_CHECK_STORAGE_KEY, String(timestamp))
  } catch {
    // Ignora ambientes com storage restrito
  }
}

export function isStaleChunkError(reason: unknown): boolean {
  const message = String(reason instanceof Error ? reason.message : (reason ?? ''))
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('Error loading dynamically imported module') ||
    message.includes('Unable to preload CSS')
  )
}

