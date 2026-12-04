import type { ResourcePaths } from './types'

function joinUrl(base: string, segment: string) {
  const left = base.replace(/\/+$/, '') || ''
  const right = segment.replace(/^\/+/, '')
  if (!left) return `/${right}`
  return `${left}/${right}`
}

/** Paths no dialecto de apps pesados: `novo`, `:id/editar`, `:id`. */
export function createResourcePaths(listPath: string): ResourcePaths {
  const list = listPath.startsWith('/') ? listPath.replace(/\/+$/, '') || '/' : `/${listPath.replace(/\/+$/, '')}`
  const root = list === '/' ? '' : list

  return {
    list: list || '/',
    novo: joinUrl(root || '/', 'novo'),
    editar: (id) => joinUrl(root || '/', `${id}/editar`),
    detalhe: (id) => joinUrl(root || '/', id),
  }
}
