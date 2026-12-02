import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@ilumea/ui'
import { ChevronsUpDown, LogOut } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/cn'
import type { LogoutPlacement, ShellHeaderMenuItem, ShellUserMenuItem } from '../navigation/types'

export function SidebarBrand({
  brandName,
  brandLogo,
  headerMenu,
}: {
  brandName: string
  brandLogo?: ReactNode
  headerMenu?: ShellHeaderMenuItem[]
}) {
  const mark =
    brandLogo ?? (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
        {brandName.slice(0, 1).toUpperCase()}
      </span>
    )

  const body = (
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
      <div className="flex h-14 shrink-0 items-center gap-2 px-3">
        {body}
      </div>
    )
  }

  return (
    <div className="flex h-14 shrink-0 items-center px-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              'flex h-12 w-full items-center gap-2 rounded-md px-2 text-left outline-none',
              'hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring',
            )}
          >
            {body}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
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
}: {
  title: string
  subtitle?: string
  photoUrl?: string
  initials?: string
  userMenu?: ShellUserMenuItem[]
  onLogout?: () => void
  logoutPlacement?: LogoutPlacement
}) {
  const avatar = photoUrl ? (
    <img src={photoUrl} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-accent text-caption font-medium text-sidebar-accent-foreground">
      {(initials ?? title).slice(0, 2).toUpperCase()}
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
      className={cn(
        'flex w-full items-center gap-2 rounded-md p-2 text-left outline-none',
        'hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring',
      )}
    >
      {avatar}
      <div className="grid min-w-0 flex-1 text-left text-caption leading-tight">
        <span className="truncate font-medium text-sidebar-foreground">{title}</span>
        {subtitle ? <span className="truncate text-muted-foreground">{subtitle}</span> : null}
      </div>
      {menuItems.length ? (
        <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : null}
    </button>
  )

  return (
    <div className="shrink-0 border-t border-sidebar-border p-2">
      {menuItems.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" className="w-56">
            <div className="flex items-center gap-2 px-2 py-1.5 text-caption">
              {avatar}
              <div className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate font-medium">{title}</span>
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
          className="mt-1 w-full justify-start"
          aria-label="Sair"
          onClick={onLogout}
        >
          <LogOut className="size-4" />
          Sair
        </Button>
      ) : null}
    </div>
  )
}
