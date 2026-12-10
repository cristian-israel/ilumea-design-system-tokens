import {
  Badge,
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useDebouncedValue,
} from '@cristian-israel/ilumea_ui'
import { ChevronDown, ChevronRight, Star } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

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
  /** Contraste do badge conforme o fill do item ativo. */
  tone?: 'primary' | 'accent'
}) {
  if (value == null || value === '') return null
  return (
    <Badge
      variant={tone ? 'outline' : 'secondary'}
      className={cn(
        'ml-auto h-4 shrink-0 px-1.5 text-caption leading-none',
        tone === 'primary' &&
          'border-sidebar-primary-foreground/35 bg-transparent text-sidebar-primary-foreground',
        tone === 'accent' &&
          'border-sidebar-accent-foreground/25 bg-transparent text-sidebar-accent-foreground',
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
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favorite?: boolean
  onToggleFavorite?: () => void
  navHrefs: readonly string[]
}) {
  if (!item.href) return null
  const active = isNavHrefActive(currentPath, item.href, navHrefs)
  const Icon = item.icon
  const tone = active ? 'primary' : undefined

  return (
    <div
      data-active={active ? 'true' : undefined}
      className={cn(
        'group flex min-w-0 items-center gap-0.5 rounded-md',
        active && 'bg-sidebar-primary text-sidebar-primary-foreground',
        !active && 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-current={active ? 'page' : undefined}
        data-ilumea-href={item.href}
        className={cn(
          'h-auto! min-h-8 min-w-0 flex-1 justify-start gap-2 px-2 py-1.5 text-caption whitespace-normal hover:bg-transparent active:bg-transparent focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
          active &&
            'font-medium text-sidebar-primary-foreground hover:text-sidebar-primary-foreground',
          !active && 'text-sidebar-foreground hover:text-sidebar-accent-foreground',
        )}
        onClick={() => onNavigate(item.href!)}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 text-left leading-snug break-words">{item.label}</span>
        <NavBadge value={item.badge} tone={tone} />
      </Button>
      {onToggleFavorite ? (
        <div
          className={cn(
            'shrink-0 pr-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
            favorite && 'opacity-100',
          )}
        >
          <FavoriteButton
            active={Boolean(favorite)}
            onToggle={onToggleFavorite}
            className={
              active
                ? 'text-sidebar-primary-foreground hover:text-sidebar-primary-foreground'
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
  collapseRoutesSignal,
  onRouteExpanded,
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
  collapseRoutesSignal: number
  onRouteExpanded: (id: string, expanded: boolean) => void
}) {
  const Icon = item.icon
  const active = itemOrChildActive(item, currentPath, navHrefs)
  const children = item.children ?? []
  const expanded = forceOpen || open

  useEffect(() => {
    onRouteExpanded(item.id, expanded)
    return () => onRouteExpanded(item.id, false)
  }, [item.id, expanded, onRouteExpanded])

  return (
    <div className="grid min-w-0 gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        data-active={active ? 'true' : undefined}
        className={cn(
          'h-auto! min-h-8 w-full min-w-0 justify-start gap-2 px-2 py-1.5 text-caption whitespace-normal focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
          active
            ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent'
            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent',
        )}
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 flex-1 text-left leading-snug break-words">{item.label}</span>
        <NavBadge value={item.badge} tone={active ? 'accent' : undefined} />
        <ChevronDown
          className={cn(
            'size-3 shrink-0 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            !expanded && '-rotate-90',
          )}
        />
      </Button>
      {expanded ? (
        <div className="ml-2.5 grid min-w-0 gap-0.5 border-l border-sidebar-border pl-1">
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
              collapseRoutesSignal={collapseRoutesSignal}
              onRouteExpanded={onRouteExpanded}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

const noopRouteExpanded = (_id: string, _expanded: boolean) => {}

function PopoverBranchItem({
  item,
  currentPath,
  onNavigate,
  favoriteIds,
  onToggleFavorite,
  forcePopover,
  navHrefs,
  collapseRoutesSignal = 0,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite?: (id: string) => void
  forcePopover?: boolean
  navHrefs: readonly string[]
  collapseRoutesSignal?: number
}) {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const Icon = item.icon
  const active = itemOrChildActive(item, currentPath, navHrefs)
  const children = item.children ?? []

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          data-active={active ? 'true' : undefined}
          aria-expanded={popoverOpen}
          className={cn(
            'h-auto! min-h-8 w-full min-w-0 justify-start gap-2 px-2 py-1.5 text-caption whitespace-normal focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
            active
              ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent'
              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent',
          )}
        >
          {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
          <span className="min-w-0 flex-1 text-left leading-snug break-words">{item.label}</span>
          <NavBadge value={item.badge} tone={active ? 'accent' : undefined} />
          <ChevronRight className="size-3 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="right" align="start" sideOffset={8} className="w-56 p-1.5">
        <div className="px-2 py-1 text-caption font-medium text-muted-foreground">{item.label}</div>
        <div className="grid min-w-0 gap-0.5">
          {children.map((child) => (
            <NavItemNode
              key={child.id}
              item={child}
              currentPath={currentPath}
              onNavigate={(href) => {
                setPopoverOpen(false)
                onNavigate(href)
              }}
              favoriteIds={favoriteIds}
              onToggleFavorite={onToggleFavorite}
              forcePopover={forcePopover}
              navHrefs={navHrefs}
              collapseRoutesSignal={collapseRoutesSignal}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function NavItemNode({
  item,
  currentPath,
  onNavigate,
  favoriteIds,
  onToggleFavorite,
  forceOpen,
  forcePopover,
  navHrefs,
  collapseRoutesSignal = 0,
  onRouteExpanded,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite?: (id: string) => void
  forceOpen?: boolean
  /** Força cadeia de popovers (trilho colapsado), ignorando `childrenPresentation: 'inline'`. */
  forcePopover?: boolean
  navHrefs: readonly string[]
  collapseRoutesSignal?: number
  onRouteExpanded?: (id: string, expanded: boolean) => void
}) {
  const branchActive = itemOrChildActive(item, currentPath, navHrefs)
  const [open, setOpen] = useState(forceOpen || branchActive)
  const pathRef = useRef(currentPath)
  const collapsedAtPath = useRef<string | null>(null)
  pathRef.current = currentPath

  useEffect(() => {
    if (!collapseRoutesSignal) return
    collapsedAtPath.current = pathRef.current
    setOpen(false)
  }, [collapseRoutesSignal])

  useEffect(() => {
    if (collapsedAtPath.current && collapsedAtPath.current !== currentPath) {
      collapsedAtPath.current = null
    }
    if (collapsedAtPath.current === currentPath && !forceOpen) {
      setOpen(false)
      return
    }
    if (forceOpen || branchActive) setOpen(true)
  }, [forceOpen, branchActive, currentPath])

  if (item.children?.length) {
    if (forcePopover || (item.childrenPresentation === 'popover' && !forceOpen)) {
      return (
        <PopoverBranchItem
          item={item}
          currentPath={currentPath}
          onNavigate={onNavigate}
          favoriteIds={favoriteIds}
          onToggleFavorite={onToggleFavorite}
          forcePopover={forcePopover}
          navHrefs={navHrefs}
          collapseRoutesSignal={collapseRoutesSignal}
        />
      )
    }

    return (
      <BranchItem
        item={item}
        currentPath={currentPath}
        onNavigate={onNavigate}
        open={open}
        onToggle={() => setOpen((value) => !value)}
        favoriteIds={favoriteIds}
        onToggleFavorite={onToggleFavorite ?? (() => {})}
        forceOpen={forceOpen}
        navHrefs={navHrefs}
        collapseRoutesSignal={collapseRoutesSignal}
        onRouteExpanded={onRouteExpanded ?? noopRouteExpanded}
      />
    )
  }

  return (
    <LeafLink
      item={item}
      currentPath={currentPath}
      onNavigate={onNavigate}
      favorite={favoriteIds.includes(item.id)}
      onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item.id) : undefined}
      navHrefs={navHrefs}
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
  collapseRoutesSignal,
  onRouteExpanded,
}: {
  group: NavGroup
  currentPath: string
  onNavigate: (href: string) => void
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
  forceOpen?: boolean
  navHrefs: readonly string[]
  collapseRoutesSignal: number
  onRouteExpanded: (id: string, expanded: boolean) => void
}) {
  const groupActive = useMemo(
    () => group.items.some((item) => itemOrChildActive(item, currentPath, navHrefs)),
    [group.items, currentPath, navHrefs],
  )
  const [open, setOpen] = useState(true)
  const expanded = forceOpen || open

  useEffect(() => {
    if (forceOpen || groupActive) setOpen(true)
  }, [forceOpen, groupActive, currentPath])

  return (
    <div className="grid min-w-0 gap-1">
      {group.label ? (
        <button
          type="button"
          className="flex w-full min-w-0 items-center gap-1 px-2 py-1 text-left text-caption font-medium tracking-wide text-muted-foreground uppercase hover:text-foreground"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="min-w-0 flex-1 truncate">{group.label}</span>
          <ChevronDown className={cn('size-3 shrink-0 transition-transform', !expanded && '-rotate-90')} />
        </button>
      ) : null}
      {expanded || !group.label ? (
        <div className="grid min-w-0 gap-0.5">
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
              collapseRoutesSignal={collapseRoutesSignal}
              onRouteExpanded={onRouteExpanded}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function CollapsedNavItem({
  item,
  currentPath,
  onNavigate,
  navHrefs,
}: {
  item: NavItem
  currentPath: string
  onNavigate: (href: string) => void
  navHrefs: readonly string[]
}) {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const Icon = item.icon
  const iconContent = Icon ? (
    <Icon className="size-4 shrink-0" />
  ) : (
    <span className="text-caption font-medium">{item.label.slice(0, 1).toUpperCase()}</span>
  )

  if (item.children?.length) {
    const active = itemOrChildActive(item, currentPath, navHrefs)
    return (
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={item.label}
                aria-expanded={popoverOpen}
                data-active={active ? 'true' : undefined}
                className={cn(
                  'mx-auto focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
                  active
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent',
                )}
              >
                {iconContent}
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
        <PopoverContent side="right" align="start" sideOffset={8} className="w-56 p-1.5">
          <div className="flex items-center gap-2 px-2 py-1 text-caption font-medium text-muted-foreground">
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            <NavBadge value={item.badge} />
          </div>
          <div className="mt-1 grid min-w-0 gap-0.5">
            {item.children.map((child) => (
              <NavItemNode
                key={child.id}
                item={child}
                currentPath={currentPath}
                onNavigate={(href) => {
                  setPopoverOpen(false)
                  onNavigate(href)
                }}
                favoriteIds={[]}
                forcePopover
                navHrefs={navHrefs}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  if (!item.href) return null
  const active = isNavHrefActive(currentPath, item.href, navHrefs)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={item.label}
          aria-current={active ? 'page' : undefined}
          data-active={active ? 'true' : undefined}
          data-ilumea-href={item.href}
          className={cn(
            'mx-auto focus-visible:ring-sidebar-ring focus-visible:ring-offset-0',
            active
              ? 'bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground active:bg-sidebar-primary'
              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent',
          )}
          onClick={() => onNavigate(item.href!)}
        >
          {iconContent}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}

export function SidebarNav({
  groups,
  currentPath,
  onNavigate,
  favoritesStore,
  collapsed = false,
  collapseRoutesSignal = 0,
  query,
  onQueryChange,
  focusSearchSignal = 0,
  onExpandedRoutesChange,
}: {
  groups: NavGroup[]
  currentPath: string
  onNavigate: (href: string) => void
  favoritesStore?: FavoritesStore
  collapsed?: boolean
  /** Incrementar fecha os ramos de rota. Grupos não entram nesse sinal. */
  collapseRoutesSignal?: number
  query: string
  onQueryChange: (value: string) => void
  /** Incrementar foca o campo Buscar rota quando a sidebar está expandida. */
  focusSearchSignal?: number
  /** Algum ramo de rota está aberto. Grupos não entram. */
  onExpandedRoutesChange?: (expanded: boolean) => void
}) {
  const searchRef = useRef<HTMLInputElement>(null)
  const focusedSearchSignal = useRef(0)
  const expandedRouteIds = useRef(new Set<string>())
  const onExpandedRoutesChangeRef = useRef(onExpandedRoutesChange)
  onExpandedRoutesChangeRef.current = onExpandedRoutesChange
  const debouncedQuery = useDebouncedValue(query)

  const reportRouteExpanded = useCallback((id: string, expanded: boolean) => {
    const ids = expandedRouteIds.current
    if (expanded) ids.add(id)
    else ids.delete(id)
    onExpandedRoutesChangeRef.current?.(ids.size > 0)
  }, [])

  useEffect(() => {
    if (!focusSearchSignal || focusSearchSignal === focusedSearchSignal.current || collapsed) return
    focusedSearchSignal.current = focusSearchSignal
    searchRef.current?.focus()
    searchRef.current?.select()
  }, [focusSearchSignal, collapsed])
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

  if (collapsed) {
    return (
      <TooltipProvider delayDuration={150}>
        <nav
          aria-label="Navegação principal"
          className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-2 py-2"
        >
          {groups.map((group, index) => (
            <div
              key={group.id}
              className={cn(
                'grid w-full justify-items-center gap-1',
                index > 0 && 'border-t border-sidebar-border pt-3',
              )}
            >
              {group.items.map((item) => (
                <CollapsedNavItem
                  key={item.id}
                  item={item}
                  currentPath={currentPath}
                  onNavigate={onNavigate}
                  navHrefs={navHrefs}
                />
              ))}
            </div>
          ))}
        </nav>
      </TooltipProvider>
    )
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 px-2 py-2">
      <Input
        ref={searchRef}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Buscar rota"
        className="h-8 text-caption"
      />

      <nav className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        {searching ? (
          searchResults.length === 0 ? (
            <p className="px-2 py-3 text-caption text-muted-foreground">Nenhuma rota encontrada</p>
          ) : (
            <div className="grid min-w-0 gap-5">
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
                  collapseRoutesSignal={collapseRoutesSignal}
                  onRouteExpanded={reportRouteExpanded}
                />
              ))}
            </div>
          )
        ) : (
          <div className="grid min-w-0 gap-5">
            {favorites.length > 0 ? (
              <div className="grid min-w-0 gap-0.5">
                <p className="px-2 text-caption font-medium tracking-wide text-muted-foreground uppercase">
                  Favoritos
                </p>
                <div className="grid min-w-0 gap-0.5">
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
                collapseRoutesSignal={collapseRoutesSignal}
                onRouteExpanded={reportRouteExpanded}
              />
            ))}
          </div>
        )}
      </nav>
    </div>
  )
}
