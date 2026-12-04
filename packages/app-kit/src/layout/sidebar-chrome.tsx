import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@cristian-israel/ilumea_ui'
import { ChevronsUpDown, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import { formatNameAndSurname, getUserInitials } from '../lib/format-user'
import type { LogoutPlacement, ShellHeaderMenuItem, ShellUserMenuItem } from '../navigation/types'

export function SidebarBrand({
  brandName,
  brandLogo,
  headerMenu,
  collapsed = false,
}: {
  brandName: string
  brandLogo?: ReactNode
  headerMenu?: ShellHeaderMenuItem[]
  collapsed?: boolean
}) {
  const mark =
    brandLogo ?? (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
        {brandName.slice(0, 1).toUpperCase()}
      </span>
    )

  const body = collapsed ? (
    mark
  ) : (
    <>
      {mark}
      <div className="grid min-w-0 flex-1 text-left text-caption leading-tight">
        <span className="truncate font-semibold text-sidebar-foreground">{brandName}</span>
      </div>
      {headerMenu?.length ? (
        <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : null}
    </>
  )

  if (!headerMenu?.length) {
    return (
      <div
        className={cn(
          'flex h-14 shrink-0 items-center',
          collapsed ? 'justify-center px-2' : 'gap-2 px-3',
        )}
      >
        {body}
      </div>
    )
  }

  return (
    <div className="flex h-14 shrink-0 items-center justify-center px-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={collapsed ? brandName : undefined}
            className={cn(
              'flex h-12 items-center rounded-md text-left outline-none',
              collapsed ? 'w-12 justify-center' : 'w-full gap-2 px-2',
              'hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring',
            )}
          >
            {body}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side={collapsed ? 'right' : 'bottom'} align="start" className="w-56">
          {headerMenu.map((item) => (
            <DropdownMenuItem key={item.id} onSelect={item.onSelect}>
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function SidebarUserFooter({
  title,
  subtitle,
  photoUrl,
  initials,
  userMenu,
  onLogout,
  logoutPlacement = 'menu',
  collapsed = false,
}: {
  title: string
  subtitle?: string
  photoUrl?: string
  initials?: string
  userMenu?: ShellUserMenuItem[]
  onLogout?: () => void
  logoutPlacement?: LogoutPlacement
  collapsed?: boolean
}) {
  const displayTitle = formatNameAndSurname(title) || title
  const displayInitials = initials
    ? initials.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || getUserInitials(title)
    : getUserInitials(title)

  const avatar = photoUrl ? (
    <img src={photoUrl} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-caption font-medium text-sidebar-accent-foreground">
      {displayInitials}
    </span>
  )

  const menuItems: ShellUserMenuItem[] = [
    ...(userMenu ?? []),
    ...(logoutPlacement === 'menu' && onLogout
      ? [{ id: 'logout', label: 'Sair', onSelect: onLogout, destructive: true as const }]
      : []),
  ]

  const trigger = (
    <button
      type="button"
      aria-label={collapsed ? displayTitle : undefined}
      className={cn(
        'flex items-center rounded-md text-left outline-none',
        collapsed ? 'mx-auto justify-center p-1.5' : 'w-full gap-2 p-2',
        'hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring',
      )}
    >
      {avatar}
      {!collapsed ? (
        <>
          <div className="grid min-w-0 flex-1 text-left text-caption leading-tight">
            <span className="truncate font-medium text-sidebar-foreground">{displayTitle}</span>
            {subtitle ? <span className="truncate text-muted-foreground">{subtitle}</span> : null}
          </div>
          {menuItems.length ? (
            <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
          ) : null}
        </>
      ) : null}
    </button>
  )

  return (
    <div className="shrink-0 border-t border-sidebar-border p-2">
      {menuItems.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent side={collapsed ? 'right' : 'top'} align="end" className="w-56">
            <div className="flex items-center gap-2 px-2 py-1.5 text-caption">
              {avatar}
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate font-medium">{displayTitle}</span>
                {subtitle ? (
                  <span className="truncate text-muted-foreground">{subtitle}</span>
                ) : null}
              </div>
            </div>
            <DropdownMenuSeparator />
            {menuItems.map((item, index) => (
              <div key={item.id}>
                {item.destructive && index > 0 ? <DropdownMenuSeparator /> : null}
                <DropdownMenuItem
                  className={item.destructive ? 'text-destructive' : undefined}
                  onSelect={item.onSelect}
                >
                  {item.label}
                </DropdownMenuItem>
              </div>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        trigger
      )}

      {logoutPlacement === 'footer' && onLogout ? (
        <Button
          variant="ghost"
          size={collapsed ? 'icon' : undefined}
          className={cn('mt-1', collapsed ? 'mx-auto flex' : 'w-full justify-start')}
          aria-label="Sair"
          onClick={onLogout}
        >
          <LogOut className="size-4" />
          {!collapsed ? 'Sair' : null}
        </Button>
      ) : null}
    </div>
  )
}
