import type { NavGroup, NavItem } from './types'

export function flattenNavItems(groups: NavGroup[]): NavItem[] {
  const items: NavItem[] = []

  const walk = (list: NavItem[]) => {
    for (const item of list) {
      if (item.href) items.push(item)
      if (item.children?.length) walk(item.children)
    }
  }

  for (const group of groups) walk(group.items)
  return items
}

function matchesQuery(label: string, query: string) {
  return label.toLowerCase().includes(query)
}

/**
 * Mantém a árvore: se um filho casa, o pai entra.
 * Se o próprio item casa, os filhos originais ficam (contexto completo do ramo).
 */
function filterItemsKeepingAncestors(items: NavItem[], query: string): NavItem[] {
  return items.flatMap((item) => {
    const filteredChildren = item.children
      ? filterItemsKeepingAncestors(item.children, query)
      : []
    const selfMatches = matchesQuery(item.label, query)

    if (!selfMatches && filteredChildren.length === 0) return []

    return [
      {
        ...item,
        children: selfMatches ? item.children : filteredChildren.length > 0 ? filteredChildren : undefined,
      },
    ]
  })
}

/**
 * Filtra a navegação pela busca, mantendo grupo e pais da rota encontrada.
 * Ex.: achar "Abertas" ainda mostra Operação > Ordens > Abertas.
 */
export function filterNavByQuery(groups: NavGroup[], query: string): NavGroup[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return []

  return groups.flatMap((group) => {
    const groupMatches = group.label ? matchesQuery(group.label, normalized) : false
    const items = groupMatches
      ? group.items
      : filterItemsKeepingAncestors(group.items, normalized)

    if (items.length === 0) return []
    return [{ ...group, items }]
  })
}
