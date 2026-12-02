import {
  Badge,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@ilumea/ui'
import { Bell, PanelLeft } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { ShellBreadcrumb, ShellNotification } from '../navigation/types'

/**
 * Header da mesa operacional (tudo que não é a sidebar).
 * Conteúdo = área abaixo deste header.
 */
export function ShellTopbar({
  title,
  breadcrumbs,
  topbarActions,
  notifications,
  onNavigate,
  onOpenMobile,
  onToggleSidebar,
  showSidebarControls,
  sidebarOpen,
}: {
  title?: ReactNode
  breadcrumbs?: ShellBreadcrumb[]
  topbarActions?: ReactNode
  notifications?: {
    count?: number
    items?: ShellNotification[]
    emptyLabel?: string
  }
  onNavigate: (href: string) => void
  onOpenMobile: () => void
  onToggleSidebar: () => void
  showSidebarControls: boolean
  sidebarOpen: boolean
}) {
  const count = notifications?.count ?? 0
  const items = notifications?.items ?? []

  return (
    <header className="flex h-[var(--topbar-height)] shrink-0 items-center gap-2 border-b border-border px-3">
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
      {notifications ? (
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Notificações" className="relative">
              <Bell className="size-4" />
              {count > 0 ? (
                <Badge className="absolute -top-1 -right-1 h-4 min-w-4 justify-center px-1" variant="destructive">
                  {count > 99 ? '99+' : count}
                </Badge>
              ) : null}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="border-b border-border px-3 py-2 text-label font-medium">Notificações</div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-3 py-4 text-body text-muted-foreground">
                  {notifications.emptyLabel ?? 'Nenhuma notificação'}
                </p>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={cn(
                      'flex w-full flex-col gap-0.5 border-b border-border px-3 py-2 text-left last:border-0 hover:bg-muted',
                      !item.read && 'bg-primary-subtle/40',
                    )}
                    onClick={item.onSelect}
                  >
                    <span className="text-label font-medium">{item.title}</span>
                    {item.description ? (
                      <span className="text-caption text-muted-foreground">{item.description}</span>
                    ) : null}
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      ) : null}
    </header>
  )
}
