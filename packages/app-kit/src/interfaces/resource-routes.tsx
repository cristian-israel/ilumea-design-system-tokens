import type { ReactNode } from 'react'
import { matchPath, Route, Routes, useParams } from 'react-router'

import { GenerateSubRoutes } from '../routing/generate-sub-routes'
import type { SubRouteConfig } from '../routing/types'

export type ResourceRoutesProps = {
  /** Conteúdo da lista — permanece montado sob overlays (não remonta ao abrir /novo). */
  list: ReactNode
  /** Sub-rotas locais (`novo`, `:id/editar`, …). O element decide modal vs página. */
  subRoutes?: SubRouteConfig[]
  /**
   * Paths relativos que substituem a lista (FormPageShell).
   * Ex.: `['novo-pagina', ':id/editar']`. Demais sub-rotas (modal) mantêm a lista visível.
   */
  pagePaths?: string[]
  fallbackTo?: string | (() => string)
}

function isPageSplat(splat: string, pagePaths: string[]) {
  if (!splat) return false
  return pagePaths.some((pattern) =>
    Boolean(matchPath({ path: pattern, end: true }, splat)),
  )
}

/**
 * Casca de rotas da resource.
 * Lista fica montada; sub-rotas de overlay só empilham o gate.
 * `pagePaths` esconde a lista quando a URL é formulário full-page.
 */
export function ResourceRoutes({
  list,
  subRoutes = [],
  pagePaths = [],
  fallbackTo = '.',
}: ResourceRoutesProps) {
  const splat = useParams()['*'] ?? ''
  const showList = !isPageSplat(splat, pagePaths)

  return (
    <>
      {showList ? list : null}
      <Routes>
        <Route index element={null} />
        {GenerateSubRoutes({ subRoutes, fallbackTo })}
      </Routes>
    </>
  )
}
