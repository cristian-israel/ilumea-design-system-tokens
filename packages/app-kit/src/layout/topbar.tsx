import {
  Avatar,
  AvatarFallback,
  Button,
  CountBadge,
  EmptyState,
  FloatingSegmentedControl,
  iconClassName,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useUIStore,
} from '@cristian-israel/ilumea_ui'
import { Bell, Check, CheckCheck, Inbox, PanelLeft } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'

import { cn } from '../lib/cn'
import { getUserInitials } from '../lib/format-user'
import type { ShellBreadcrumb, ShellNotification, ShellTopbarList } from '../navigation/types'

type ShellListFilter = 'all' | 'unread' | 'read'
type ShellListSort = 'newest' | 'oldest' | 'unread-first'

function receivedTime(item: ShellNotification): number {
  if (item.receivedAt == null || item.receivedAt === '') return 0
  const value =
    typeof item.receivedAt === 'number' ? item.receivedAt : Date.parse(String(item.receivedAt))
  return Number.isFinite(value) ? value : 0
}

function filterShellItems(items: ShellNotification[], filter: ShellListFilter) {
  if (filter === 'unread') return items.filter((item) => !item.read)
  if (filter === 'read') return items.filter((item) => item.read)
  return items
}

function sortShellItems(
  items: ShellNotification[],
  sort: ShellListSort,
  indexById: Map<string, number>,
) {
  const next = [...items]
  next.sort((a, b) => {
    if (sort === 'unread-first') {
      const unreadDelta = Number(!!a.read) - Number(!!b.read)
      if (unreadDelta !== 0) return unreadDelta
    }
    if (sort === 'newest' || sort === 'oldest' || sort === 'unread-first') {
      const timeDelta = receivedTime(b) - receivedTime(a)
      if (timeDelta !== 0) return sort === 'oldest' ? -timeDelta : timeDelta
    }
    return (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0)
  })
  return next
}

function useShellListView(items: ShellNotification[]) {
  const [filter, setFilter] = useState<ShellListFilter>('all')
  const [sort, setSort] = useState<ShellListSort>('unread-first')

  const indexById = useMemo(() => {
    const map = new Map<string, number>()
    items.forEach((item, index) => map.set(item.id, index))
    return map
  }, [items])

  const visible = useMemo(
    () => sortShellItems(filterShellItems(items, filter), sort, indexById),
    [items, filter, sort, indexById],
  )

  return { filter, setFilter, sort, setSort, visible }
}

function ShellListControls({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  filterLabel,
}: {
  filter: ShellListFilter
  onFilterChange: (value: ShellListFilter) => void
  sort: ShellListSort
  onSortChange: (value: ShellListSort) => void
  filterLabel: string
}) {
  return (
    <div className="flex flex-col gap-2 border-b border-border px-3 py-2">
      <FloatingSegmentedControl
        aria-label={filterLabel}
        className="w-full max-w-none"
        value={filter}
        onValueChange={onFilterChange}
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'unread', label: 'Não lidas' },
          { value: 'read', label: 'Lidas' },
        ]}
      />

      <Select value={sort} onValueChange={(value) => onSortChange(value as ShellListSort)}>
        <SelectTrigger size="sm" className="w-full" aria-label="Ordenar">
          <SelectValue placeholder="Ordenar" />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="unread-first">Não lidas primeiro</SelectItem>
          <SelectItem value="newest">Mais recentes</SelectItem>
          <SelectItem value="oldest">Mais antigas</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

const INBOX_SHEET_ID = 'shell-inbox'

function NotificationRow({
  item,
  onSelect,
  onMarkRead,
}: {
  item: ShellNotification
  onSelect?: () => void
  onMarkRead?: (id: string) => void
}) {
  const unread = !item.read

  return (
    <div
      className={cn(
        'flex w-full items-start border-b border-border last:border-0 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        'hover:bg-muted/70',
      )}
    >
      <button
        type="button"
        className="flex min-w-0 flex-1 gap-2.5 px-3 py-2.5 text-left focus-visible:bg-muted/70 focus-visible:outline-none"
        onClick={() => {
          item.onSelect?.()
          onSelect?.()
        }}
      >
        <span className="mt-1.5 flex w-2 shrink-0 justify-center" aria-hidden>
          {unread ? <span className="size-1.5 rounded-full bg-brand" /> : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span
              className={cn(
                'truncate text-label text-foreground',
                unread ? 'font-semibold' : 'font-medium',
              )}
            >
              {item.title}
            </span>
            {item.at ? (
              <span
                className={cn(
                  'shrink-0 text-caption',
                  unread ? 'font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {item.at}
              </span>
            ) : null}
          </span>
          {item.description ? (
            <span className="mt-0.5 line-clamp-2 block text-caption text-muted-foreground">
              {item.description}
            </span>
          ) : null}
        </span>
      </button>
      {unread && onMarkRead ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="mt-1.5 mr-1.5 shrink-0 text-muted-foreground hover:text-foreground"
          aria-label="Marcar como lida"
          onClick={(event) => {
            event.stopPropagation()
            onMarkRead(item.id)
          }}
        >
          <Check className="size-3.5" aria-hidden />
        </Button>
      ) : null}
    </div>
  )
}

function NotificationsPanel({
  list,
  onItemSelect,
}: {
  list: ShellTopbarList
  onItemSelect?: () => void
}) {
  const items = list.items ?? []
  const { filter, setFilter, sort, setSort, visible } = useShellListView(items)

  if (items.length === 0) {
    return (
      <EmptyState
        className="py-10"
        icon={<Bell className={iconClassName.lg} aria-hidden />}
        title={list.emptyLabel ?? 'Nenhuma notificação'}
        description="Eventos do sistema e alertas aparecem aqui."
      />
    )
  }

  return (
    <div className="flex max-h-[min(28rem,70vh)] min-h-0 flex-col">
      <ShellListControls
        filter={filter}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
        filterLabel="Filtrar notificações"
      />

      {visible.length === 0 ? (
        <EmptyState
          className="py-8"
          icon={<Bell className={iconClassName.lg} aria-hidden />}
          title="Nada neste filtro"
          description="Troque o filtro ou a ordenação para ver outros eventos."
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {visible.map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              onSelect={onItemSelect}
              onMarkRead={list.onMarkRead}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function NotificationsPopover({ list }: { list: ShellTopbarList }) {
  const unreadCount = list.count ?? 0
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Notificações" className="relative">
          <Bell className="size-4" />
          <CountBadge count={unreadCount} variant="destructive" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <span className="text-label font-medium">Notificações</span>
          {list.onMarkAllRead && unreadCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-caption text-muted-foreground hover:text-foreground"
              onClick={() => list.onMarkAllRead?.()}
            >
              <CheckCheck className="size-3.5" aria-hidden />
              Marcar todas
            </Button>
          ) : null}
        </div>
        <NotificationsPanel list={list} />
      </PopoverContent>
    </Popover>
  )
}

function InboxMessageRow({
  item,
  onSelect,
}: {
  item: ShellNotification
  onSelect?: () => void
}) {
  const unread = !item.read
  const sender = item.from ?? item.title
  const subject = item.from ? item.title : undefined
  const initials = getUserInitials(sender) || '?'

  return (
    <button
      type="button"
      className={cn(
        'flex w-full gap-3 px-4 py-3 text-left transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        'border-b border-border last:border-0 hover:bg-muted/70',
        'focus-visible:bg-muted/70 focus-visible:outline-none',
      )}
      onClick={() => {
        item.onSelect?.()
        onSelect?.()
      }}
    >
      <span className="relative mt-0.5 shrink-0">
        <Avatar size="md">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        {unread ? (
          <span
            className="absolute top-0 left-0 size-2 -translate-x-0.5 -translate-y-0.5 rounded-full bg-brand"
            aria-hidden
          />
        ) : null}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span
            className={cn(
              'truncate text-label text-foreground',
              unread ? 'font-semibold' : 'font-medium',
            )}
          >
            {sender}
          </span>
          {item.at ? (
            <span
              className={cn(
                'shrink-0 text-caption',
                unread ? 'font-medium text-foreground' : 'text-muted-foreground',
              )}
            >
              {item.at}
            </span>
          ) : null}
        </span>
        {subject ? (
          <span
            className={cn(
              'mt-0.5 block truncate text-body',
              unread ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {subject}
          </span>
        ) : null}
        {item.description ? (
          <span className="mt-0.5 line-clamp-1 block text-caption text-muted-foreground">
            {item.description}
          </span>
        ) : null}
      </span>
    </button>
  )
}

function InboxPanel({
  list,
  onItemSelect,
}: {
  list: ShellTopbarList
  onItemSelect?: () => void
}) {
  const items = list.items ?? []
  const { filter, setFilter, sort, setSort, visible } = useShellListView(items)

  if (items.length === 0) {
    return (
      <EmptyState
        className="py-16"
        icon={<Inbox className={iconClassName.lg} aria-hidden />}
        title={list.emptyLabel ?? 'Caixa vazia'}
        description="Pedidos, aprovações e transferências aparecem aqui."
      />
    )
  }

  return (
    <div className="-mx-4 -mb-4 flex min-h-0 flex-1 flex-col border-t border-border">
      <div className="px-1">
        <ShellListControls
          filter={filter}
          onFilterChange={setFilter}
          sort={sort}
          onSortChange={setSort}
          filterLabel="Filtrar mensagens"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          className="py-12"
          icon={<Inbox className={iconClassName.lg} aria-hidden />}
          title="Nada neste filtro"
          description="Troque o filtro ou a ordenação para ver outras mensagens."
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {visible.map((item) => (
            <InboxMessageRow key={item.id} item={item} onSelect={onItemSelect} />
          ))}
        </div>
      )}
    </div>
  )
}

function InboxSheetButton({ list }: { list: ShellTopbarList }) {
  const items = list.items ?? []
  const unread = items.filter((item) => !item.read).length
  const description =
    items.length === 0
      ? undefined
      : unread > 0
        ? `${unread} não ${unread === 1 ? 'lida' : 'lidas'}`
        : 'Tudo lido'

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Caixa de entrada"
      className="relative"
      onClick={() => {
        useUIStore.getState().openSheet({
          id: INBOX_SHEET_ID,
          title: 'Caixa de entrada',
          description,
          side: 'right',
          size: 'md',
          content: (
            <InboxPanel
              list={list}
              onItemSelect={() => useUIStore.getState().closeSheet(INBOX_SHEET_ID)}
            />
          ),
        })
      }}
    >
      <Inbox className="size-4" />
      <CountBadge count={list.count ?? unread} variant="destructive" />
    </Button>
  )
}

/**
 * Header da mesa operacional (tudo que não é a sidebar).
 * Flat — sem pílula nem encapsulamento.
 */
export function ShellTopbar({
  title,
  breadcrumbs,
  topbarActions,
  notifications,
  inbox,
  onSearchNav,
  onOpenMobile,
  onToggleSidebar,
  showSidebarControls,
  hideMobileMenuButton = false,
  sidebarOpen,
}: {
  title?: ReactNode
  breadcrumbs?: ShellBreadcrumb[]
  topbarActions?: ReactNode
  notifications?: ShellTopbarList
  inbox?: ShellTopbarList
  /** Preenche a busca de rotas da sidebar com o rótulo do trecho. */
  onSearchNav?: (label: string) => void
  onOpenMobile: () => void
  onToggleSidebar: () => void
  showSidebarControls: boolean
  /** Quando há `mobileNav` no AppShell, a barra inferior substitui o hamburger. */
  hideMobileMenuButton?: boolean
  sidebarOpen: boolean
}) {
  return (
    <header className="flex h-[var(--topbar-height)] w-full shrink-0 items-center gap-2 px-3">
      {showSidebarControls ? (
        <>
          {!hideMobileMenuButton ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="Menu"
              onClick={onOpenMobile}
            >
              <PanelLeft className="size-4" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            aria-label={sidebarOpen ? 'Recolher menu' : 'Expandir menu'}
            aria-pressed={sidebarOpen}
            onClick={onToggleSidebar}
          >
            <PanelLeft className="size-4" />
          </Button>
        </>
      ) : null}

      <div className="min-w-0 flex-1">
        {breadcrumbs?.length ? (
          <nav className="flex min-w-0 items-center gap-1 overflow-hidden text-caption text-muted-foreground">
            {breadcrumbs.map((crumb, index) => {
              const last = index === breadcrumbs.length - 1
              return (
                <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1">
                  {index > 0 ? <span>/</span> : null}
                  {onSearchNav ? (
                    <button
                      type="button"
                      className={cn('truncate hover:text-foreground', last && 'text-foreground')}
                      onClick={() => onSearchNav(crumb.label)}
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span className={cn('truncate', last && 'text-foreground')}>{crumb.label}</span>
                  )}
                </span>
              )
            })}
          </nav>
        ) : title ? (
          <h1 className="truncate font-heading text-title font-medium">{title}</h1>
        ) : null}
      </div>

      {topbarActions}
      {inbox ? <InboxSheetButton list={inbox} /> : null}
      {notifications ? <NotificationsPopover list={notifications} /> : null}
    </header>
  )
}
