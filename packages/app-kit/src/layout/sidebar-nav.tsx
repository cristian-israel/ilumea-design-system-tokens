import { Badge, Button, Input, useDebouncedValue } from '@ilumea/ui'
import { ChevronDown, Star } from 'lucide-react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { cn } from '../lib/cn'
import { createFavoritesStore, type FavoritesStore } from '../navigation/favorites'
import { filterNavByQuery, flattenNavItems } from '../navigation/flatten-nav'
import { collectNavHrefs, isNavHrefActive, itemOrChildActive } from '../navigation/is-active'
import type { NavGroup, NavItem } from '../navigation/types'

function NavBadge({
  value,
  tone,
}: {
  value?: string | number
  /** Contraste do badge conforme o fill da folha ativa. */
  tone?: 'route' | 'subroute'
}) {
  if (value == null || value === '') return null
  return (
    <Badge
      variant={tone ? 'outline' : 'secondary'}
      className={cn(
        'ml-auto h-4 shrink-0 px-1.5 text-caption leading-none',
        tone === 'route' &&
          'border-sidebar-primary-foreground/35 bg-transparent text-sidebar-primary-foreground',
        tone === 'subroute' &&
          'border-sidebar-accent-foreground/25 bg-transparent text-sidebar-accent-foreground dark:border-sidebar-primary-foreground/35 dark:text-sidebar-primary-foreground',
      )}
    >
      {value}
    </Badge>
  )
}

function FavoriteButton({
  active,
  onToggle,
  className,
}: {
  active: boolean
  onToggle: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-sm p-0.5 text-muted-foreground hover:text-sidebar-primary',
        active && 'text-sidebar-primary',
        className,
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
  navHrefs,
  nested = false,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favorite?: boolean
  onToggleFavorite?: () => void
  navHrefs: readonly string[]
  /** Subrota: fill claro; rota de topo: fill escuro/forte. */
  nested?: boolean
}) {
  if (!item.href) return null
  const active = isNavHrefActive(currentPath, item.href, navHrefs)
  const Icon = item.icon
  /* Claro: subrota = accent (claro); dark: mesma força da rota (primary). */
  const tone = active ? (nested ? 'subroute' : 'route') : undefined

  return (
    <div
      className={cn(
        'group flex items-center gap-0.5 rounded-md',
        active &&
          nested &&
          'bg-sidebar-accent text-sidebar-accent-foreground dark:bg-sidebar-primary dark:text-sidebar-primary-foreground',
        active && !nested && 'bg-sidebar-primary text-sidebar-primary-foreground',
        !active && 'text-sidebar-foreground hover:bg-sidebar-accent',
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-current={active ? 'page' : undefined}
        className={cn(
          'h-8 min-w-0 flex-1 justify-start gap-2 px-2 text-caption hover:bg-transparent focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
          active &&
            nested &&
            'font-medium text-sidebar-accent-foreground hover:text-sidebar-accent-foreground dark:text-sidebar-primary-foreground dark:hover:text-sidebar-primary-foreground',
          active && !nested && 'font-medium text-sidebar-primary-foreground hover:text-sidebar-primary-foreground',
          !active && 'text-sidebar-foreground',
        )}
        onClick={() => onNavigate(item.href!)}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <NavBadge value={item.badge} tone={tone} />
      </Button>
      {onToggleFavorite ? (
        <div
          className={cn(
            'pr-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
            favorite && 'opacity-100',
          )}
        >
          <FavoriteButton
            active={Boolean(favorite)}
            onToggle={onToggleFavorite}
            className={
              active
                ? nested
                  ? 'text-sidebar-accent-foreground hover:text-sidebar-accent-foreground dark:text-sidebar-primary-foreground dark:hover:text-sidebar-primary-foreground'
                  : 'text-sidebar-primary-foreground hover:text-sidebar-primary-foreground'
                : undefined
            }
          />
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
  navHrefs,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  open: boolean
  onToggle: () => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
  navHrefs: readonly string[]
}) {
  const Icon = item.icon
  const active = itemOrChildActive(item, currentPath, navHrefs)
  const children = item.children ?? []
  const expanded = forceOpen || open

  return (
    <div className="grid gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 w-full justify-start gap-2 px-2 text-caption text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
          /* Pai sem fill — evita “slider” com a subrota ativa. */
          active && 'font-medium text-sidebar-foreground',
        )}
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        <NavBadge value={item.badge} />
        <ChevronDown
          className={cn(
            'size-3 shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            !expanded && '-rotate-90',
          )}
        />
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
              navHrefs={navHrefs}
              nested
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
  navHrefs,
  nested = false,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
  navHrefs: readonly string[]
  nested?: boolean
}) {
  const branchActive = itemOrChildActive(item, currentPath, navHrefs)
  const [open, setOpen] = useState(forceOpen || branchActive)

  useEffect(() => {
    if (forceOpen || branchActive) setOpen(true)
  }, [forceOpen, branchActive])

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
        navHrefs={navHrefs}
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
      navHrefs={navHrefs}
      nested={nested}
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
  navHrefs,
}: {
  group: NavGroup
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
  navHrefs: readonly string[]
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
              navHrefs={navHrefs}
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
  const debouncedQuery = useDebouncedValue(query)
  const store = useMemo(() => favoritesStore ?? createFavoritesStore(), [favoritesStore])
  const favoriteIds = useSyncExternalStore(store.subscribe, store.getIds, () => [])

  const flat = useMemo(() => flattenNavItems(groups), [groups])
  const navHrefs = useMemo(() => collectNavHrefs(groups), [groups])
  const favorites = useMemo(
    () => flat.filter((item) => favoriteIds.includes(item.id)),
    [flat, favoriteIds],
  )
  const searchResults = useMemo(
    () => filterNavByQuery(groups, debouncedQuery),
    [groups, debouncedQuery],
  )
  const searching = debouncedQuery.trim().length > 0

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
                  navHrefs={navHrefs}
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
                      navHrefs={navHrefs}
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
                navHrefs={navHrefs}
              />
            ))}
          </div>
        )}
      </nav>
    </div>
  )
}
