import { Badge, Button, Input } from '@ilumea/ui'
import { ChevronDown, Star } from 'lucide-react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { cn } from '../lib/cn'
import { createFavoritesStore, type FavoritesStore } from '../navigation/favorites'
import { filterNavByQuery, flattenNavItems } from '../navigation/flatten-nav'
import { itemOrChildActive, isPathActive } from '../navigation/is-active'
import type { NavGroup, NavItem } from '../navigation/types'

function NavBadge({ value }: { value?: string | number }) {
  if (value == null || value === '') return null
  return (
    <Badge variant="secondary" className="ml-auto h-4 shrink-0 px-1.5 text-caption leading-none">
      {value}
    </Badge>
  )
}

function FavoriteButton({
  active,
  onToggle,
}: {
  active: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-sm p-0.5 text-muted-foreground hover:text-foreground',
        active && 'text-warning',
      )}
      aria-label={active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      onClick={(event) => {
        event.stopPropagation()
        onToggle()
      }}
    >
      <Star className={cn('size-3.5', active && 'fill-current')} />
    </button>
  )
}

function LeafLink({
  item,
  currentPath,
  onNavigate,
  favorite,
  onToggleFavorite,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favorite?: boolean
  onToggleFavorite?: () => void
}) {
  if (!item.href) return null
  const active = isPathActive(currentPath, item.href)
  const Icon = item.icon

  return (
    <div
      className={cn(
        'group flex items-center gap-0.5 rounded-md hover:bg-sidebar-accent',
        active && 'bg-sidebar-primary hover:bg-sidebar-primary',
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 min-w-0 flex-1 justify-start gap-2 px-2 text-caption text-sidebar-foreground hover:bg-transparent',
          active &&
            'font-medium text-sidebar-primary-foreground hover:text-sidebar-primary-foreground',
        )}
        onClick={() => onNavigate(item.href!)}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <NavBadge value={item.badge} />
      </Button>
      {onToggleFavorite ? (
        <div
          className={cn(
            'pr-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
            favorite && 'opacity-100',
          )}
        >
          <FavoriteButton active={Boolean(favorite)} onToggle={onToggleFavorite} />
        </div>
      ) : null}
    </div>
  )
}

function BranchItem({
  item,
  currentPath,
  onNavigate,
  open,
  onToggle,
  favoriteIds,
  onToggleFavorite,
  forceOpen,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  open: boolean
  onToggle: () => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
}) {
  const Icon = item.icon
  const active = itemOrChildActive(item, currentPath)
  const children = item.children ?? []
  const expanded = forceOpen || open

  return (
    <div className="grid gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 w-full justify-start gap-2 px-2 text-caption text-sidebar-foreground hover:bg-sidebar-accent',
          active &&
            'bg-sidebar-primary font-medium text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground',
        )}
        onClick={onToggle}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <NavBadge value={item.badge} />
        <ChevronDown className={cn('size-3 shrink-0 transition-transform', !expanded && '-rotate-90')} />
      </Button>
      {expanded ? (
        <div className="ml-2.5 grid gap-0.5 border-l border-sidebar-border pl-1">
          {children.map((child) => (
            <NavItemNode
              key={child.id}
              item={child}
              currentPath={currentPath}
              onNavigate={onNavigate}
              favoriteIds={favoriteIds}
              onToggleFavorite={onToggleFavorite}
              forceOpen={forceOpen}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function NavItemNode({
  item,
  currentPath,
  onNavigate,
  favoriteIds,
  onToggleFavorite,
  forceOpen,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
}) {
  const [open, setOpen] = useState(forceOpen || itemOrChildActive(item, currentPath))

  useEffect(() => {
    if (forceOpen || itemOrChildActive(item, currentPath)) setOpen(true)
  }, [currentPath, item, forceOpen])

  if (item.children?.length) {
    return (
      <BranchItem
        item={item}
        currentPath={currentPath}
        onNavigate={onNavigate}
        open={open}
        onToggle={() => setOpen((value) => !value)}
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite}
        forceOpen={forceOpen}
      />
    )
  }

  return (
    <LeafLink
      item={item}
      currentPath={currentPath}
      onNavigate={onNavigate}
      favorite={favoriteIds.includes(item.id)}
      onToggleFavorite={() => onToggleFavorite(item.id)}
    />
  )
}

function NavGroupBlock({
  group,
  currentPath,
  onNavigate,
  favoriteIds,
  onToggleFavorite,
  forceOpen,
}: {
  group: NavGroup
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
}) {
  const [open, setOpen] = useState(true)
  const expanded = forceOpen || open

  return (
    <div className="grid gap-1">
      {group.label ? (
        <button
          type="button"
          className="flex w-full items-center gap-1 px-2 py-1 text-left text-caption font-medium tracking-wide text-muted-foreground uppercase hover:text-foreground"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="min-w-0 flex-1 truncate">{group.label}</span>
          <ChevronDown className={cn('size-3 shrink-0 transition-transform', !expanded && '-rotate-90')} />
        </button>
      ) : null}
      {expanded || !group.label ? (
        <div className="grid gap-0.5">
          {group.items.map((item) => (
            <NavItemNode
              key={item.id}
              item={item}
              currentPath={currentPath}
              onNavigate={onNavigate}
              favoriteIds={favoriteIds}
              onToggleFavorite={onToggleFavorite}
              forceOpen={forceOpen}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function SidebarNav({
  groups,
  currentPath,
  onNavigate,
  favoritesStore,
}: {
  groups: NavGroup[]
  currentPath: string
  onNavigate: (href: string) => void
  favoritesStore?: FavoritesStore
}) {
  const [query, setQuery] = useState('')
  const store = useMemo(() => favoritesStore ?? createFavoritesStore(), [favoritesStore])
  const favoriteIds = useSyncExternalStore(store.subscribe, store.getIds, () => [])

  const flat = useMemo(() => flattenNavItems(groups), [groups])
  const favorites = useMemo(
    () => flat.filter((item) => favoriteIds.includes(item.id)),
    [flat, favoriteIds],
  )
  const searchResults = useMemo(() => filterNavByQuery(groups, query), [groups, query])
  const searching = query.trim().length > 0

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 py-2">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar rota"
        className="h-8 text-caption"
      />

      <nav className="min-h-0 flex-1 overflow-y-auto">
        {searching ? (
          searchResults.length === 0 ? (
            <p className="px-2 py-3 text-caption text-muted-foreground">Nenhuma rota encontrada</p>
          ) : (
            <div className="grid gap-5">
              {searchResults.map((group) => (
                <NavGroupBlock
                  key={group.id}
                  group={group}
                  currentPath={currentPath}
                  onNavigate={onNavigate}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={store.toggle}
                  forceOpen
                />
              ))}
            </div>
          )
        ) : (
          <div className="grid gap-5">
            {favorites.length > 0 ? (
              <div className="grid gap-1">
                <p className="px-2 text-caption font-medium tracking-wide text-muted-foreground uppercase">
                  Favoritos
                </p>
                <div className="grid gap-0.5">
                  {favorites.map((item) => (
                    <LeafLink
                      key={item.id}
                      item={item}
                      currentPath={currentPath}
                      onNavigate={onNavigate}
                      favorite
                      onToggleFavorite={() => store.toggle(item.id)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {groups.map((group) => (
              <NavGroupBlock
                key={group.id}
                group={group}
                currentPath={currentPath}
                onNavigate={onNavigate}
                favoriteIds={favoriteIds}
                onToggleFavorite={store.toggle}
              />
            ))}
          </div>
        )}
      </nav>
    </div>
  )
}
