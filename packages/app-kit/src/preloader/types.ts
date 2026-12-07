import type { ReactNode } from 'react'

export const PRELOADER_BOOT_ID = 'ilumea-boot-preloader'

export type PreloaderNavigate = (
  to: string,
  options?: { replace?: boolean },
) => void | Promise<void>

export type PreloaderState = 'idle' | 'active' | 'exiting' | 'error'

export type PreloaderError = {
  message: string
  isTimeout: boolean
}

export type PreloaderFinishOptions = {
  /** Rota de destino antes de revelar a tela (ex.: `'/login'`). */
  redirectTo?: string
  /** Usa replace na navegação (default: `true`). */
  replace?: boolean
  /** Libera imediatamente mesmo com pendências ainda abertas (default: `false`). */
  force?: boolean
}

export type PreloaderController = {
  state: PreloaderState
  visible: boolean
  pendingKeys: readonly string[]
  message: string | undefined
  error: PreloaderError | null
  hold: (key: string, message?: string) => void
  release: (key: string) => void
  setMessage: (message: string, key?: string) => void
  finish: (options?: PreloaderFinishOptions) => void
  restart: (message?: string) => void
  fail: (message?: string, onRetry?: () => void) => void
}

export type PreloaderProviderProps = {
  children: ReactNode
  /** Navegação injetada pelo app (desacoplada de react-router/etc.). */
  onNavigate?: PreloaderNavigate
  /** Rota atual (ex.: `location.pathname`). Usada para só revelar após o destino montar. */
  currentPath?: string
  /** Inicia bloqueado no boot até o app liberar (default: `true`). */
  initialActive?: boolean
  /**
   * Exibe o overlay. Com `false`, o splash não aparece e `finish({ redirectTo })`
   * navega na hora (default: `true`).
   */
  enabled?: boolean
  /** Marca customizada (SVG/elemento). Fallback: monograma de `brandName`. */
  brand?: ReactNode
  brandName?: string
  /** Mensagem padrão quando nenhuma etapa informou texto. */
  defaultMessage?: string
  /** Tempo mínimo visível em ms para evitar flash (default: `320`). */
  minDurationMs?: number
  /** Timeout global em ms até exibir estado de erro recuperável (default: `12000`, `0` desativa). */
  timeoutMs?: number
  /** Ação padrão do botão "Tentar novamente" em erro/timeout. */
  onRetry?: () => void
  /** ID do elemento estático no `index.html` para handoff (default: `'ilumea-boot-preloader'`). */
  bootElementId?: string
}
