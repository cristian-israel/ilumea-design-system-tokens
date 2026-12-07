import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@cristian-israel/ilumea_ui'
import { useMemo, useState, type CSSProperties } from 'react'

import { cn } from '../lib/cn'
import { filterNavGroups } from '../navigation/filter-nav'
import type { AppShellProps } from '../navigation/types'
import { useOptionalPermissions } from '../permissions/permissions-provider'
import { ShortcutsProvider } from '../shortcuts/shortcuts-provider'
import { AppContextMenu } from './app-context-menu'
import { MobileBottomNav } from './mobile-bottom-nav'
import { PageContainer } from './page-container'
import { SidebarBrand, SidebarUserFooter } from './sidebar-chrome'
import { SidebarNav } from './sidebar-nav'
import { ShellTopbar } from './topbar'

/**
 * Shell = sidebar (na frente, flutuante).
 * Mesa = header + conteúdo flat (sem encapsulamento).
 */
function SidebarPanel({
  brandName,
  brandLogo,
  headerMenu,
  groups,
  currentPath,
  onNavigate,
  user,
  userMenu,
  onLogout,
  logoutPlacement,
  collapsed = false,
  collapseRoutesSignal = 0,
}: {
  brandName: string
  brandLogo?: AppShellProps['brandLogo']
  headerMenu?: AppShellProps['headerMenu']
  groups: ReturnType<typeof filterNavGroups>
  currentPath: string
  onNavigate: (href: string) => void
  user: AppShellProps['user']
  userMenu?: AppShellProps['userMenu']
  onLogout?: AppShellProps['onLogout']
  logoutPlacement?: AppShellProps['logoutPlacement']
  collapsed?: boolean
  collapseRoutesSignal?: number
}) {
  return (
    <>
      <SidebarBrand
        brandName={brandName}
        brandLogo={brandLogo}
        headerMenu={headerMenu}
        collapsed={collapsed}
      />
      <SidebarNav
        groups={groups}
        currentPath={currentPath}
        onNavigate={onNavigate}
        collapsed={collapsed}
        collapseRoutesSignal={collapseRoutesSignal}
      />
      <SidebarUserFooter
        title={user.title}
        subtitle={user.subtitle}
        photoUrl={user.photoUrl}
        initials={user.initials}
        userMenu={userMenu}
        onLogout={onLogout}
        logoutPlacement={logoutPlacement}
        collapsed={collapsed}
      />
    </>
  )
}

export function AppShell({
  nav,
  can,
  currentPath,
  onNavigate,
  children,
  brandName,
  brandLogo,
  headerMenu,
  user,
  userMenu,
  onLogout,
  logoutPlacement = 'menu',
  title,
  breadcrumbs,
  topbarActions,
  notifications,
  inbox,
  defaultSidebarOpen = true,
  hideSidebar = false,
  mobileNav,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapseRoutesSignal, setCollapseRoutesSignal] = useState(0)
  const permissionsCtx = useOptionalPermissions()
  const resolvedCan = can ?? permissionsCtx?.can ?? (() => true)
  const groups = useMemo(() => filterNavGroups(nav, resolvedCan), [nav, resolvedCan])
  const hasMobileNav = Boolean(mobileNav)

  const navigate = (href: string) => {
    onNavigate(href)
    setMobileOpen(false)
  }

  return (
    <ShortcutsProvider
      can={resolvedCan}
      onToggleSidebar={hideSidebar ? undefined : () => setSidebarOpen((value) => !value)}
    >
      <AppContextMenu
        currentPath={currentPath}
        onNavigate={navigate}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={hideSidebar ? undefined : () => setSidebarOpen((value) => !value)}
        onCollapseRoutes={
          hideSidebar || !sidebarOpen ? undefined : () => setCollapseRoutesSignal((value) => value + 1)
        }
      >
        <div className="fixed inset-0 flex overflow-hidden overscroll-none bg-background text-foreground">
        {!hideSidebar ? (
          <aside
            data-collapsed={!sidebarOpen ? 'true' : undefined}
            className={cn(
              'hidden min-h-0 shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width] duration-[var(--duration-base)] ease-[var(--ease-out)] md:flex',
              'md:my-2 md:ml-2 md:rounded-xl md:border md:border-sidebar-border md:shadow-sm',
              sidebarOpen
                ? 'w-[var(--sidebar-width)]'
                : 'w-[var(--sidebar-width-collapsed)]',
            )}
          >
            <SidebarPanel
              brandName={brandName}
              brandLogo={brandLogo}
              headerMenu={headerMenu}
              groups={groups}
              currentPath={currentPath}
              onNavigate={navigate}
              user={user}
              userMenu={userMenu}
              onLogout={onLogout}
              logoutPlacement={logoutPlacement}
              collapsed={!sidebarOpen}
              collapseRoutesSignal={collapseRoutesSignal}
            />
          </aside>
        ) : null}

        {!hideSidebar && !hasMobileNav ? (
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetContent side="left" size="sm" className="flex flex-col bg-sidebar p-0 text-sidebar-foreground">
              <SheetHeader className="sr-only">
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <SidebarPanel
                brandName={brandName}
                brandLogo={brandLogo}
                headerMenu={headerMenu}
                groups={groups}
                currentPath={currentPath}
                onNavigate={navigate}
                user={user}
                userMenu={userMenu}
                onLogout={onLogout}
                logoutPlacement={logoutPlacement}
                collapseRoutesSignal={collapseRoutesSignal}
              />
            </SheetContent>
          </Sheet>
        ) : null}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <ShellTopbar
            title={title}
            breadcrumbs={breadcrumbs}
            topbarActions={topbarActions}
            notifications={notifications}
            inbox={inbox}
            onNavigate={navigate}
            onOpenMobile={() => setMobileOpen(true)}
            onToggleSidebar={() => setSidebarOpen((value) => !value)}
            showSidebarControls={!hideSidebar}
            hideMobileMenuButton={hasMobileNav}
            sidebarOpen={sidebarOpen}
          />
          <main
            className={cn(
              'flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain',
              hasMobileNav && 'pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0',
            )}
            style={
              hasMobileNav
                ? ({ viewTransitionName: 'ilumea-shell-page' } as CSSProperties)
                : undefined
            }
          >
            {children}
          </main>
        </div>

        {mobileNav ? (
          <MobileBottomNav
            config={mobileNav}
            currentPath={currentPath}
            onNavigate={navigate}
            can={resolvedCan}
            userMenu={userMenu}
            onLogout={onLogout}
          />
        ) : null}
      </div>
      </AppContextMenu>
    </ShortcutsProvider>
  )
}

export { PageContainer }
