import type { PreloaderController } from '@cristian-israel/ilumea_app_kit'

export type BootScenario = 'authenticated' | 'unauthenticated' | 'timeout'

const STORAGE_KEY = 'ilumea:playground:boot-scenario'

export function getBootScenario(): BootScenario {
  if (typeof window === 'undefined') return 'authenticated'
  const param = new URLSearchParams(window.location.search).get('boot')
  if (param === 'authenticated' || param === 'unauthenticated' || param === 'timeout') {
    return param
  }
  const stored = sessionStorage.getItem(STORAGE_KEY)
  if (stored === 'authenticated' || stored === 'unauthenticated' || stored === 'timeout') {
    return stored
  }
  return 'authenticated'
}

export function setBootScenario(scenario: BootScenario) {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(STORAGE_KEY, scenario)
}

/**
 * Executa os fluxos simulados de inicialização no playground (2 segundos).
 * Retorna função de limpeza para cancelar timers em unmount/retry.
 */
export function runBootScenario(
  preloader: Pick<PreloaderController, 'hold' | 'release' | 'finish' | 'restart'>,
  scenario: BootScenario,
  options?: { redirectOnSuccess?: string },
): () => void {
  const timers: number[] = []

  if (scenario === 'unauthenticated') {
    preloader.restart('Conferindo autenticação...')
    preloader.hold('auth', 'Conferindo autenticação...')
    timers.push(
      window.setTimeout(() => {
        preloader.release('auth')
        preloader.finish({ redirectTo: '/login', force: true })
      }, 2000),
    )
    return () => timers.forEach((id) => window.clearTimeout(id))
  }

  if (scenario === 'timeout') {
    preloader.restart('Conferindo autenticação...')
    preloader.hold('auth', 'Conferindo autenticação...')
    // Intencionalmente não libera a pendência para acionar timeoutMs do PreloaderProvider.
    return () => timers.forEach((id) => window.clearTimeout(id))
  }

  // Autenticado: 3 pendências simultâneas liberadas progressivamente em 2s.
  preloader.restart('Conferindo autenticação...')
  preloader.hold('initial-data', 'Preparando dados iniciais...')
  preloader.hold('permissions', 'Carregando permissões...')
  preloader.hold('auth', 'Conferindo autenticação...')
  preloader.finish({ redirectTo: options?.redirectOnSuccess })

  timers.push(
    window.setTimeout(() => {
      preloader.release('auth')
    }, 800),
  )
  timers.push(
    window.setTimeout(() => {
      preloader.release('permissions')
    }, 1450),
  )
  timers.push(
    window.setTimeout(() => {
      preloader.release('initial-data')
    }, 2000),
  )

  return () => timers.forEach((id) => window.clearTimeout(id))
}
