import {
  Button,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@cristian-israel/ilumea_ui'
import { Menu, RefreshCw } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'

import { useOptionalAppUpdate } from '../app-update/app-update-provider'
import { formatBuildLabel, shortBuildId } from '../app-update/version-utils'
import { cn } from '../lib/cn'
import { isPathActive, normalizePath } from '../navigation/is-active'
import type { MobileNavConfig, MobileNavItem, ShellUserMenuItem } from '../navigation/types'

const MAX_BAR_ITEMS = 3

function pathMatches(currentPath: string, href: string, end?: boolean) {
  if (end || normalizePath(href) === '/') {
    return normalizePath(currentPath) === normalizePath(href)
  }
  return isPathActive(currentPath, href)
}

function NavGlyph({
  item,
  active,
  fallback,
  statusDot = false,
}: {
  item?: MobileNavItem
  active: boolean
  fallback?: ReactNode
  statusDot?: boolean
}) {
  const Icon = item?.icon
  return (
    <span
      className={cn(
        'relative inline-flex size-8 items-center justify-center rounded-full transition-[color,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
        active ? 'bg-primary-subtle text-primary' : 'text-muted-foreground',
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            'size-4 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            active ? 'scale-110' : 'scale-100',
          )}
          aria-hidden
        />
      ) : fallback ? (
        <span
          className={cn(
            'inline-flex transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)]',
            active ? 'scale-110' : 'scale-100',
          )}
        >
          {fallback}
        </span>
      ) : null}
      {item?.badge != null && item.badge !== '' ? (
        <span className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-destructive px-0.5 text-[9px] font-medium text-destructive-foreground">
          {item.badge}
        </span>
      ) : statusDot ? (
        <span
          aria-hidden
          className="absolute top-0 right-0 size-2.5 rounded-full bg-warning ring-2 ring-background motion-safe:animate-pulse"
        />
      ) : null}
    </span>
  )
}

function TabButton({
  active,
  label,
  onClick,
  ariaCurrent,
  ariaExpanded,
  ariaHaspopup,
  glyph,
}: {
  active: boolean
  label: string
  onClick: () => void
  ariaCurrent?: 'page'
  ariaExpanded?: boolean
  ariaHaspopup?: 'dialog'
  glyph: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        'relative flex min-h-14 items-center justify-center px-1 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.97]',
        active ? 'text-primary' : 'text-muted-foreground',
      )}
      aria-current={ariaCurrent}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHaspopup}
      onClick={onClick}
    >
      {glyph}
    </button>
  )
}

export function MobileBottomNav({
  config,
  currentPath,
  onNavigate,
  can,
  userMenu,
  onLogout,
}: {
  config: MobileNavConfig
  currentPath: string
  onNavigate: (href: string) => void
  can: (permission: string) => boolean
  userMenu?: ShellUserMenuItem[]
  onLogout?: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const appUpdate = useOptionalAppUpdate()
  const hasUpdate = Boolean(appUpdate?.hasUpdate)
  const versionLabel =
    appUpdate?.showVersionInShell && appUpdate.current ? formatBuildLabel(appUpdate.current) : ''

  const barItems = useMemo(
    () =>
      config.bar
        .filter((item) => !item.permission || can(item.permission))
        .slice(0, MAX_BAR_ITEMS),
    [can, config.bar],
  )

  const menuItems = useMemo(
    () => (config.menu ?? []).filter((item) => !item.permission || can(item.permission)),
    [can, config.menu],
  )

  const userMenuActive = useMemo(
    () =>
      (userMenu ?? []).some(
        (item) => item.href != null && item.href !== '' && pathMatches(currentPath, item.href),
      ),
    [currentPath, userMenu],
  )
  const menuActive =
    menuItems.some((item) => pathMatches(currentPath, item.href, item.end)) || userMenuActive
  const menuLabel = config.menuLabel ?? 'Menu'
  const menuTitle = config.menuTitle ?? 'Menu'
  const columns = barItems.length + 1

  const activeIndex = useMemo(() => {
    const barIndex = barItems.findIndex((item) => pathMatches(currentPath, item.href, item.end))
    if (barIndex >= 0) return barIndex
    if (menuActive || menuOpen) return barItems.length
    return -1
  }, [barItems, currentPath, menuActive, menuOpen])

  const go = (href: string) => {
    onNavigate(href)
    setMenuOpen(false)
  }

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        aria-label="Principal"
      >
        <div
          className="relative grid"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-0 h-0.5 transition-[transform,opacity] duration-[var(--duration-base)] ease-[var(--ease-out)]',
              activeIndex < 0 ? 'opacity-0' : 'opacity-100',
            )}
            style={{
              width: `${100 / columns}%`,
              transform: `translate3d(${Math.max(activeIndex, 0) * 100}%, 0, 0)`,
            }}
          >
            <span className="mx-auto block h-full w-[calc(100%-1.5rem)] rounded-full bg-primary" />
          </span>

          {barItems.map((item) => {
            const active = pathMatches(currentPath, item.href, item.end)
            return (
              <TabButton
                key={item.id}
                active={active}
                label={item.label}
                ariaCurrent={active ? 'page' : undefined}
                onClick={() => onNavigate(item.href)}
                glyph={<NavGlyph item={item} active={active} />}
              />
            )
          })}
          <TabButton
            active={menuActive || menuOpen}
            label={hasUpdate ? `${menuLabel} (atualização disponível)` : menuLabel}
            ariaExpanded={menuOpen}
            ariaHaspopup="dialog"
            onClick={() => setMenuOpen(true)}
            glyph={
              <NavGlyph
                active={menuActive || menuOpen}
                statusDot={hasUpdate}
                fallback={<Menu className="size-4" aria-hidden />}
              />
            }
          />
        </div>
      </nav>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
        <DrawerContent className="md:hidden">
          <div className="mx-auto w-full max-w-md pb-[env(safe-area-inset-bottom)]">
            <DrawerHeader className="text-left">
              <DrawerTitle>{menuTitle}</DrawerTitle>
            </DrawerHeader>
            <div className="grid gap-1 px-4 pb-4">
              {hasUpdate ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    appUpdate?.reloadApp()
                  }}
                  className="mb-1 flex items-center gap-2.5 rounded-lg border border-warning/30 bg-warning-subtle px-3 py-2.5 text-left text-warning-subtle-foreground transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.99]"
                >
                  <RefreshCw className="size-4 shrink-0" aria-hidden />
                  <span className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate text-label font-medium">Nova versão disponível</span>
                    <span className="truncate text-caption opacity-90">
                      Toque para atualizar agora
                      {appUpdate?.remote ? ` (${shortBuildId(appUpdate.remote.buildId)})` : ''}
                    </span>
                  </span>
                </button>
              ) : null}

              {menuItems.map((item) => {
                const active = pathMatches(currentPath, item.href, item.end)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={cn(
                      'flex h-11 items-center gap-2 rounded-lg px-3 text-body transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.99]',
                      active
                        ? 'bg-muted text-primary'
                        : 'text-foreground hover:bg-muted',
                    )}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => go(item.href)}
                  >
                    {item.icon ? <item.icon className="size-4 shrink-0" aria-hidden /> : null}
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                  </button>
                )
              })}

              {userMenu?.map((item) => {
                const active =
                  item.href != null && item.href !== '' && pathMatches(currentPath, item.href)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={cn(
                      'flex h-11 items-center gap-2 rounded-lg px-3 text-body transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] active:scale-[0.99]',
                      item.destructive
                        ? 'text-destructive hover:bg-muted'
                        : active
                          ? 'bg-muted text-primary'
                          : 'text-foreground hover:bg-muted',
                    )}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      setMenuOpen(false)
                      item.onSelect()
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                  </button>
                )
              })}

              {onLogout ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-2"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                >
                  Sair
                </Button>
              ) : null}

              {versionLabel ? (
                <p className="pt-2 text-center text-caption text-muted-foreground">
                  Versão {versionLabel}
                </p>
              ) : null}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
