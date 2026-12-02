import type { NavGroup, NavItem } from './types'

export function normalizePath(path: string) {
  if (!path) return '/'
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1)
  return path
}

/** Match bruto: igual ou prefixo (`/filiais` em `/filiais/regioes`). */
export function isPathActive(currentPath: string, href?: string) {
  if (!href) return false
  const current = normalizePath(currentPath)
  const target = normalizePath(href)
  if (target === '/') return current === '/'
  return current === target || current.startsWith(`${target}/`)
}

/**
 * Ativo na nav: prefixo só vale se nenhuma outra rota do menu for um match mais específico.
 * Assim `/filiais` e `/filiais/regioes` no mesmo nível não acendem juntos.
 */
export function isNavHrefActive(
  currentPath: string,
  href: string | undefined,
  navHrefs: readonly string[],
) {
  if (!href || !isPathActive(currentPath, href)) return false
  const target = normalizePath(href)
  const current = normalizePath(currentPath)
  if (current === target) return true

  return !navHrefs.some((other) => {
    if (!other || other === href) return false
    const candidate = normalizePath(other)
    if (candidate.length <= target.length) return false
    return isPathActive(currentPath, candidate)
  })
}

export function collectNavHrefs(groups: readonly NavGroup[]): string[] {
  const hrefs: string[] = []

  const walk = (items: readonly NavItem[]) => {
    for (const item of items) {
      if (item.href) hrefs.push(item.href)
      if (item.children?.length) walk(item.children)
    }
  }

  for (const group of groups) walk(group.items)
  return hrefs
}

export function itemOrChildActive(
  item: NavItem,
  currentPath: string,
  navHrefs: readonly string[] = [],
): boolean {
  if (navHrefs.length > 0) {
    if (isNavHrefActive(currentPath, item.href, navHrefs)) return true
    return (item.children ?? []).some((child) => itemOrChildActive(child, currentPath, navHrefs))
  }
  if (isPathActive(currentPath, item.href)) return true
  return (item.children ?? []).some((child) => itemOrChildActive(child, currentPath, navHrefs))
}
