import type { NavGroup, NavItem } from './types'

/** Cauda fixa do grupo `sistema`, de cima para baixo. O restante do grupo fica antes. */
export const SYSTEM_NAV_TAIL = ['comunicados', 'notificacoes', 'atualizacao', 'preferencias'] as const

/** Cauda fixa do grupo `metricas`. Logs fica por último. */
export const METRICS_NAV_TAIL = ['logs'] as const

function orderNavTail(items: NavItem[], tailIds: readonly string[]): NavItem[] {
  const rank = new Map<string, number>(tailIds.map((id, index) => [id, index]))
  const rest: NavItem[] = []
  const tail: NavItem[] = []
  for (const item of items) {
    if (rank.has(item.id)) tail.push(item)
    else rest.push(item)
  }
  tail.sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0))
  return [...rest, ...tail]
}

export function orderSystemNavItems(items: NavItem[]): NavItem[] {
  return orderNavTail(items, SYSTEM_NAV_TAIL)
}

export function orderMetricsNavItems(items: NavItem[]): NavItem[] {
  return orderNavTail(items, METRICS_NAV_TAIL)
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
    const items =
      group.id === 'sistema'
        ? orderSystemNavItems(filtered)
        : group.id === 'metricas'
          ? orderMetricsNavItems(filtered)
          : filtered
    if (items.length === 0) return []
    return [{ ...group, items }]
  })
}
