import type { ReactNode } from 'react'

export type SubRouteConfig = {
  path?: string
  element: ReactNode | (() => ReactNode)
}

export type GenerateSubRoutesOptions = {
  /** Mantido por compatibilidade; o splat do pai resolve o aninhamento. */
  basePath?: string
  subRoutes: SubRouteConfig[]
  fallbackTo?: string | (() => string)
}

export type ResourcePaths = {
  list: string
  novo: string
  editar: (id: string) => string
  detalhe: (id: string) => string
}
