import {
  Badge,
  Button,
  iconClassName,
  Popover,
  PopoverContent,
  PopoverTrigger,
  useUIStore,
} from '@ilumea/ui'
import { Bell, Inbox, PanelLeft } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { ShellBreadcrumb, ShellTopbarList } from '../navigation/types'

const INBOX_SHEET_ID = 'shell-inbox'

function TopbarListItems({
  list,
  emptyLabel,
  onItemSelect,
}: {
  list: ShellTopbarList
  emptyLabel: string
  onItemSelect?: () => void
}) {
  const items = list.items ?? []

  if (items.length === 0) {
    return (
      <p className="px-3 py-4 text-body text-muted-foreground">{list.emptyLabel ?? emptyLabel}</p>
    )
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={cn(
            'flex w-full flex-col gap-0.5 border-b border-border px-3 py-2 text-left last:border-0 hover:bg-muted',
            !item.read && 'bg-primary-subtle/40',
          )}
          onClick={() => {
            item.onSelect?.()
            onItemSelect?.()
          }}
        >
          <span className="text-label font-medium">{item.title}</span>
          {item.description ? (
            <span className="text-caption text-muted-foreground">{item.description}</span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

function TopbarCountBadge({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <Badge className="absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1" variant="destructive">
      {count > 99 ? '99+' : count}
    </Badge>
  )
}

function NotificationsPopover({ list }: { list: ShellTopbarList }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label="Notificações" className="relative">
          <Bell className="size-4" />
          <TopbarCountBadge count={list.count ?? 0} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b border-border px-3 py-2 text-label font-medium">Notificações</div>
        <TopbarListItems list={list} emptyLabel="Nenhuma notificação" />
      </PopoverContent>
    </Popover>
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
  const unread = items.filter((item) => !item.read).length

  return (
    <div className="-mx-4 -mb-4 flex min-h-0 flex-1 flex-col border-t border-border">
      <p className="px-4 py-2 text-caption text-muted-foreground">
        {items.length === 0
          ? 'Nenhuma mensagem'
          : unread === 0
            ? 'Tudo lido'
            : `${unread} não ${unread === 1 ? 'lida' : 'lidas'}`}
      </p>
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-10 text-center">
          <Inbox className={cn(iconClassName.lg, 'text-muted-foreground')} aria-hidden />
          <p className="text-label">{list.emptyLabel ?? 'Caixa vazia'}</p>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="flex w-full gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-muted"
              onClick={() => {
                item.onSelect?.()
                onItemSelect?.()
              }}
            >
              <span
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  item.read ? 'bg-transparent' : 'bg-primary',
                )}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className={cn('truncate text-label', !item.read && 'font-medium')}>
                    {item.from ?? item.title}
                  </span>
                  {item.at ? (
                    <span className="shrink-0 text-caption text-muted-foreground">{item.at}</span>
                  ) : null}
                </span>
                {item.from ? (
                  <span className="block truncate text-body">{item.title}</span>
                ) : null}
                {item.description ? (
                  <span className="line-clamp-2 text-caption text-muted-foreground">
                    {item.description}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function InboxSheetButton({ list }: { list: ShellTopbarList }) {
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
      <TopbarCountBadge count={list.count ?? 0} />
    </Button>
  )
}

/**
 * Header da mesa operacional (tudo que não é a sidebar).
 * Conteúdo = área abaixo deste header.
 */
export function ShellTopbar({
  title,
  breadcrumbs,
  topbarActions,
  notifications,
  inbox,
  onNavigate,
  onOpenMobile,
  onToggleSidebar,
  showSidebarControls,
  sidebarOpen,
  shellSurface = false,
}: {
  title?: ReactNode
  breadcrumbs?: ShellBreadcrumb[]
  topbarActions?: ReactNode
  notifications?: ShellTopbarList
  inbox?: ShellTopbarList
  onNavigate: (href: string) => void
  onOpenMobile: () => void
  onToggleSidebar: () => void
  showSidebarControls: boolean
  sidebarOpen: boolean
  /** Fundo do shell no header da mesa (quando elevation = shell) — pílula flutuante. */
  shellSurface?: boolean
}) {
  const bar = (
    <header
      className={cn(
        'flex h-[var(--topbar-height)] w-full items-center gap-2 px-3',
        shellSurface
          ? 'rounded-xl border border-sidebar-border bg-sidebar text-sidebar-foreground shadow-sm'
          : 'shrink-0',
      )}
    >
      {showSidebarControls ? (
        <>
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
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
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
                  {crumb.href && !last ? (
                    <button
                      type="button"
                      className="truncate hover:text-foreground"
                      onClick={() => onNavigate(crumb.href!)}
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

  if (!shellSurface) return bar

  /* Padding do encapsulamento fica no pai da mesa; aqui só a pílula. */
  return <div className="shrink-0">{bar}</div>
}
