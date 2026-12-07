import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@cristian-israel/ilumea_ui'
import { ChevronsUpDown, LogOut, RefreshCw } from 'lucide-react'
import type { ReactNode } from 'react'

import { useOptionalAppUpdate } from '../app-update/app-update-provider'
import { formatBuildLabel, formatBuildTooltip, shortBuildId } from '../app-update/version-utils'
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
  const appUpdate = useOptionalAppUpdate()
  const hasUpdate = Boolean(appUpdate?.hasUpdate)
  const showVersion = Boolean(appUpdate?.showVersionInShell && appUpdate.current)
  const versionLabel = showVersion ? formatBuildLabel(appUpdate?.current) : ''
  const versionTooltip = appUpdate
    ? formatBuildTooltip(appUpdate.current, appUpdate.remote, hasUpdate)
    : ''
  const hasHeaderMenu = Boolean(headerMenu?.length)

  const baseMark =
    brandLogo ?? (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-caption font-semibold text-primary-foreground">
        {brandName.slice(0, 1).toUpperCase()}
      </span>
    )

  const mark = (
    <span className="relative inline-flex shrink-0">
      {baseMark}
      {collapsed && hasUpdate ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-sidebar motion-safe:animate-pulse"
        />
      ) : null}
    </span>
  )

  const updateBadgeContent = (
    <Badge
      variant="warning"
      className="h-4 gap-1 px-1.5 py-0 text-caption leading-none motion-safe:animate-pulse"
    >
      <RefreshCw className="size-2.5 shrink-0" aria-hidden />
      <span>Atualizar</span>
    </Badge>
  )

  const subtitleNode = hasUpdate ? (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          {hasHeaderMenu ? (
            <span
              role="button"
              tabIndex={0}
              onClick={(event) => {
                event.preventDefault()
                event.stopPropagation()
                appUpdate?.reloadApp()
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  event.stopPropagation()
                  appUpdate?.reloadApp()
                }
              }}
              className="mt-0.5 inline-flex w-fit cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              {updateBadgeContent}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => appUpdate?.reloadApp()}
              className="mt-0.5 inline-flex w-fit cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              {updateBadgeContent}
            </button>
          )}
        </TooltipTrigger>
        <TooltipContent side="right">
          {versionTooltip ? `${versionTooltip} · Clique para atualizar` : 'Nova versão disponível · Clique para atualizar'}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : versionLabel ? (
    <span className="truncate text-caption text-muted-foreground" title={versionTooltip}>
      {versionLabel}
    </span>
  ) : null

  const body = collapsed ? (
    mark
  ) : (
    <>
      {mark}
      <div className="grid min-w-0 flex-1 text-left text-caption leading-tight">
        <span className="truncate font-semibold text-sidebar-foreground">{brandName}</span>
        {subtitleNode}
      </div>
      {hasHeaderMenu ? (
        <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden />
      ) : null}
    </>
  )

  if (!hasHeaderMenu) {
    if (collapsed && hasUpdate) {
      return (
        <div className="flex h-14 shrink-0 items-center justify-center px-2">
          <TooltipProvider delayDuration={150}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`${brandName} — Nova versão disponível. Clique para atualizar.`}
                  onClick={() => appUpdate?.reloadApp()}
                  className="flex size-10 items-center justify-center rounded-md outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  {mark}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {versionTooltip ? `${versionTooltip} · Clique para atualizar` : 'Nova versão disponível · Clique para atualizar'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      )
    }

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
          {hasUpdate ? (
            <>
              <DropdownMenuItem
                onSelect={() => appUpdate?.reloadApp()}
                className="gap-2 font-medium text-warning-subtle-foreground focus:bg-warning-subtle focus:text-warning-subtle-foreground"
              >
                <RefreshCw className="size-4 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate">
                  Atualizar agora
                  {appUpdate?.remote ? ` (${shortBuildId(appUpdate.remote.buildId)})` : ''}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          ) : null}
          {headerMenu!.map((item) => (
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
