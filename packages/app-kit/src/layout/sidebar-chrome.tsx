import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@ilumea/ui'
import { ChevronDown, LogOut } from 'lucide-react'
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
      <span className="flex size-7 items-center justify-center rounded-md bg-sidebar-primary text-caption font-semibold text-sidebar-primary-foreground">
        {brandName.slice(0, 1).toUpperCase()}
      </span>
    )

  const body = (
    <div className="flex w-full items-center gap-2">
      {mark}
      <span className="min-w-0 flex-1 truncate text-caption font-semibold text-sidebar-foreground">
        {brandName}
      </span>
      {headerMenu?.length ? <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" /> : null}
    </div>
  )

  if (!headerMenu?.length) {
    return <div className="flex h-12 shrink-0 items-center px-3">{body}</div>
  }

  return (
    <div className="flex h-12 shrink-0 items-center px-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-full px-1">
            {body}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-48">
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
    <img src={photoUrl} alt="" className="size-7 rounded-full object-cover" />
  ) : (
    <span className="flex size-7 items-center justify-center rounded-full bg-sidebar-accent text-caption font-medium text-sidebar-accent-foreground">
      {(initials ?? title).slice(0, 2).toUpperCase()}
    </span>
  )

  const menuItems = [
    ...(userMenu ?? []),
    ...(logoutPlacement === 'menu' && onLogout
      ? [{ id: 'logout', label: 'Sair', onSelect: onLogout, destructive: true as const }]
      : []),
  ]

  const trigger = (
    <button
      type="button"
      className="flex w-full items-center gap-2 rounded-md p-1.5 text-left hover:bg-sidebar-accent"
    >
      {avatar}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-caption font-medium text-sidebar-foreground">{title}</span>
        {subtitle ? (
          <span className="block truncate text-caption text-muted-foreground">{subtitle}</span>
        ) : null}
      </span>
    </button>
  )

  return (
    <div className="shrink-0 border-t border-sidebar-border p-2">
      {menuItems.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="min-w-48">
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
        <Button variant="ghost" className="mt-1 w-full justify-start" aria-label="Sair" onClick={onLogout}>
          <LogOut className="size-4" />
          Sair
        </Button>
      ) : null}
    </div>
  )
}
