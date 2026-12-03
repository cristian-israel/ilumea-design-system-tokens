import { collectNavHrefs, isNavHrefActive } from './is-active'
import type { NavGroup, NavItem } from './types'

/**
 * Resolve as permissões declaradas no `nav` para uma determinada rota,
 * acumulando permissões de itens pai e encontrando o match mais específico.
 */
export function getPermissionForPath(
  groups: readonly NavGroup[],
  currentPath: string,
): string[] {
  const navHrefs = collectNavHrefs(groups)
  let matched: string[] | null = null

  const walk = (items: readonly NavItem[], inherited: string[]) => {
    for (const item of items) {
      const nextInherited = item.permission ? [...inherited, item.permission] : inherited
      if (item.href && isNavHrefActive(currentPath, item.href, navHrefs)) {
        matched = nextInherited
        return
      }
      if (item.children?.length) {
        walk(item.children, nextInherited)
        if (matched !== null) return
      }
    }
  }

  for (const group of groups) {
    walk(group.items, [])
    if (matched !== null) break
  }

  return matched ?? []
}
