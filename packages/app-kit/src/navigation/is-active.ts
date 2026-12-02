import type { NavItem } from './types'

export function normalizePath(path: string) {
  if (!path) return '/'
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1)
  return path
}

export function isPathActive(currentPath: string, href?: string) {
  if (!href) return false
  const current = normalizePath(currentPath)
  const target = normalizePath(href)
  if (target === '/') return current === '/'
  return current === target || current.startsWith(`${target}/`)
}

export function itemOrChildActive(item: NavItem, currentPath: string): boolean {
  if (isPathActive(currentPath, item.href)) return true
  return (item.children ?? []).some((child) => itemOrChildActive(child, currentPath))
}
