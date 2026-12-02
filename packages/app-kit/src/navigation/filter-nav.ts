import type { NavGroup, NavItem } from './types'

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
    const items = filterNavItems(group.items, can)
    if (items.length === 0) return []
    return [{ ...group, items }]
  })
}
