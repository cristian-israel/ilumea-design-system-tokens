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
  // React Router 7+/8: `matchPath` exige pathname absoluto (leading `/`).
  // O splat de `useParams()['*']` vem sem barra (`abc` / `abc/editar`).
  const pathname = splat.startsWith('/') ? splat : `/${splat}`
  return pagePaths.some((pattern) => {
    const path = pattern.startsWith('/') ? pattern : `/${pattern}`
    return Boolean(matchPath({ path, end: true }, pathname))
  })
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
