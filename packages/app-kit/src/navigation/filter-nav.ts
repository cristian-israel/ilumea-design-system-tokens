import type { NavGroup, NavItem } from './types'

/** Cauda fixa do grupo `sistema`, de cima para baixo. O restante do grupo fica antes. */
export const SYSTEM_NAV_TAIL = ['saude', 'atualizacao', 'preferencias'] as const

const systemNavTailRank = new Map<string, number>(SYSTEM_NAV_TAIL.map((id, index) => [id, index]))

export function orderSystemNavItems(items: NavItem[]): NavItem[] {
  const rest: NavItem[] = []
  const tail: NavItem[] = []
  for (const item of items) {
    if (systemNavTailRank.has(item.id)) tail.push(item)
    else rest.push(item)
  }
  tail.sort((a, b) => (systemNavTailRank.get(a.id) ?? 0) - (systemNavTailRank.get(b.id) ?? 0))
  return [...rest, ...tail]
}

function canSee(item: NavItem, can: (permission: string) => boolean) {
  return !item.permission || can(item.permission)
}

export function filterNavItems(items: NavItem[], can: (permission: string) => boolean): NavItem[] {
  return items.flatMap((item) => {
    if (!canSee(item, can)) return []

    const children = item.children ? filterNavItems(item.children, can) : undefined
    if (item.children && (!children || children.length === 0) && !item.href) {
      return []
    }

    return [{ ...item, children }]
  })
}

export function filterNavGroups(groups: NavGroup[], can: (permission: string) => boolean): NavGroup[] {
  return groups.flatMap((group) => {
    const filtered = filterNavItems(group.items, can)
    const items = group.id === 'sistema' ? orderSystemNavItems(filtered) : filtered
    if (items.length === 0) return []
    return [{ ...group, items }]
  })
}
