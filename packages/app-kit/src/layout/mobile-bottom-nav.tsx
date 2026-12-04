import {
  Button,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@ilumea/ui'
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
        'relative inline-flex size-8 items-center justify-center rounded-full transition-colors',
        active ? 'bg-primary-subtle text-primary' : 'text-muted-foreground',
      )}
    >
      {Icon ? <Icon className="size-4" aria-hidden /> : fallback}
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
      className={cn(
        'relative flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-caption transition-colors',
        active ? 'font-medium text-primary' : 'text-muted-foreground',
      )}
      aria-current={ariaCurrent}
      aria-expanded={ariaExpanded}
      aria-haspopup={ariaHaspopup}
      onClick={onClick}
    >
      <span
        className={cn(
          'absolute inset-x-3 top-0 h-0.5 rounded-full bg-primary transition-opacity',
          active ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden
      />
      {glyph}
      <span className="max-w-full truncate">{label}</span>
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
          className="grid"
          style={{ gridTemplateColumns: `repeat(${barItems.length + 1}, minmax(0, 1fr))` }}
        >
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
              <NavGlyph active={menuActive || menuOpen} fallback={<Menu className="size-4" aria-hidden />} />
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
                      'flex h-11 items-center gap-2 rounded-lg px-3 text-body',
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
                    'flex h-11 items-center gap-2 rounded-lg px-3 text-body hover:bg-muted',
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
