import {
  Button,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@cristian-israel/ilumea_ui'
import { Menu } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'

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
}: {
  item?: MobileNavItem
  active: boolean
  fallback?: ReactNode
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

  const menuActive = menuItems.some((item) => pathMatches(currentPath, item.href, item.end))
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
            label={menuLabel}
            ariaExpanded={menuOpen}
            ariaHaspopup="dialog"
            onClick={() => setMenuOpen(true)}
            glyph={
              <NavGlyph
                active={menuActive || menuOpen}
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

              {userMenu?.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    'flex h-11 items-center gap-2 rounded-lg px-3 text-body transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:bg-muted active:scale-[0.99]',
                    item.destructive ? 'text-destructive' : 'text-foreground',
                  )}
                  onClick={() => {
                    setMenuOpen(false)
                    item.onSelect()
                  }}
                >
                  <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                </button>
              ))}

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
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
