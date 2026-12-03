import { useEffect, useRef, type ReactNode } from 'react'

import { useOptionalPreloader } from '../preloader/preloader-provider'
import { ForbiddenPage } from '../status/forbidden-page'
import type { StatusPageLayout } from '../status/status-page'
import { evaluatePermission, useOptionalPermissions } from './permissions-provider'
import type { PermissionCheck, PermissionMode, PermissionRequirement } from './types'

export type RequirePermissionProps = {
  /** Permissão única ou lista de permissões exigidas. Ausente/vazia libera o acesso. */
  permission?: PermissionRequirement | null
  /** `'all'` exige todas (padrão); `'any'` exige ao menos uma. */
  mode?: PermissionMode
  /** Sobrescreve o `can` do `PermissionsProvider`. */
  can?: PermissionCheck
  /**
   * Conteúdo exibido quando negado. Se omitido e `onGoHome` for informado,
   * renderiza automaticamente `<ForbiddenPage />` (403).
   */
  fallback?: ReactNode
  /** Redirecionamento opcional em vez de exibir o fallback 403. */
  redirectTo?: string
  /** Função de navegação injetada pelo app para `redirectTo`. */
  onNavigate?: (to: string, options?: { replace?: boolean }) => void
  /** Usa `replace` ao redirecionar (default: `true`). */
  replace?: boolean
  /** Caminho exibido na pílula do `ForbiddenPage` padrão. */
  path?: string
  /** Callback do botão principal do `ForbiddenPage` padrão. */
  onGoHome?: () => void
  /** Callback do botão secundário do `ForbiddenPage` padrão. */
  onGoBack?: () => void
  /** Layout do `ForbiddenPage` padrão (`'embedded'` ou `'fullscreen'`). */
  layout?: StatusPageLayout
  /**
   * Aguarda o `PreloaderProvider` sair de `active`/`error` antes de avaliar/renderizar
   * (default: `true`, evita flash de 403 durante boot de auth/permissões).
   */
  waitForPreloader?: boolean
  children: ReactNode
}

const denyAll: PermissionCheck = () => false

/**
 * Guarda de rota agnóstica de router.
 * Aguarda o preloader (quando presente), bloqueia renderização sem permissão e exibe
 * `ForbiddenPage` (403) ou redireciona via `redirectTo` + `onNavigate`.
 */
export function RequirePermission({
  permission,
  mode = 'all',
  can,
  fallback,
  redirectTo,
  onNavigate,
  replace = true,
  path,
  onGoHome,
  onGoBack,
  layout = 'embedded',
  waitForPreloader = true,
  children,
}: RequirePermissionProps) {
  const preloader = useOptionalPreloader()
  const ctx = useOptionalPermissions()
  const check = can ?? ctx?.can ?? denyAll

  const blockedByPreloader =
    waitForPreloader &&
    Boolean(preloader && (preloader.state === 'active' || preloader.state === 'error'))

  const allowed = evaluatePermission(check, permission, mode)
  const shouldRedirect = !blockedByPreloader && !allowed && Boolean(redirectTo && onNavigate)

  const onNavigateRef = useRef(onNavigate)
  onNavigateRef.current = onNavigate

  useEffect(() => {
    if (!shouldRedirect || !redirectTo) return
    onNavigateRef.current?.(redirectTo, { replace })
  }, [shouldRedirect, redirectTo, replace])

  if (blockedByPreloader) return null
  if (allowed) return <>{children}</>
  if (shouldRedirect) return null

  if (fallback !== undefined) return <>{fallback}</>

  if (onGoHome) {
    return (
      <ForbiddenPage
        path={path}
        layout={layout}
        onGoHome={onGoHome}
        onGoBack={onGoBack}
        waitForPreloader={waitForPreloader}
      />
    )
  }

  return null
}
