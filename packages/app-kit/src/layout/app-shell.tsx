import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@ilumea/ui'
import { useMemo, useState } from 'react'

import { cn } from '../lib/cn'
import { filterNavGroups } from '../navigation/filter-nav'
import type { AppShellProps } from '../navigation/types'
import { ShortcutsProvider } from '../shortcuts/shortcuts-provider'
import { PageContainer } from './page-container'
import { SidebarBrand, SidebarUserFooter } from './sidebar-chrome'
import { SidebarNav } from './sidebar-nav'
import { ShellTopbar } from './topbar'

/**
 * Shell = sidebar.
 * Mesa operacional = header + conteúdo (tudo que não é a sidebar).
 * Conteúdo = área abaixo do header da mesa operacional.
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
}) {
  return (
    <>
      <SidebarBrand brandName={brandName} brandLogo={brandLogo} headerMenu={headerMenu} />
      <SidebarNav groups={groups} currentPath={currentPath} onNavigate={onNavigate} />
      <SidebarUserFooter
        title={user.title}
        subtitle={user.subtitle}
        photoUrl={user.photoUrl}
        initials={user.initials}
        userMenu={userMenu}
        onLogout={onLogout}
        logoutPlacement={logoutPlacement}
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
  elevation = 'shell',
  defaultSidebarOpen = true,
  hideSidebar = false,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen)
  const [mobileOpen, setMobileOpen] = useState(false)
  const groups = useMemo(() => filterNavGroups(nav, can), [nav, can])
  const shellInFront = elevation === 'shell'
  const mesaInFront = elevation === 'mesa'

  const navigate = (href: string) => {
    onNavigate(href)
    setMobileOpen(false)
  }

  return (
    <ShortcutsProvider
      can={can}
      onToggleSidebar={hideSidebar ? undefined : () => setSidebarOpen((value) => !value)}
    >
      <div
        className={cn(
          'fixed inset-0 flex overflow-hidden overscroll-none text-foreground',
          shellInFront ? 'bg-background' : 'bg-sidebar',
        )}
      >
        {!hideSidebar ? (
          <aside
            className={cn(
              'hidden min-h-0 shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width,opacity,margin] duration-[var(--duration-base)] ease-[var(--ease-out)] md:flex',
              shellInFront &&
                'md:my-2 md:ml-2 md:rounded-xl md:border md:border-sidebar-border md:shadow-sm',
              sidebarOpen
                ? 'w-[var(--sidebar-width)] opacity-100'
                : cn(
                    'pointer-events-none w-0 overflow-hidden opacity-0',
                    shellInFront && 'md:ml-0 md:border-0 md:shadow-none',
                  ),
            )}
            aria-hidden={!sidebarOpen}
          >
            {sidebarOpen ? (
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
              />
            ) : null}
          </aside>
        ) : null}

        {!hideSidebar ? (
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
              />
            </SheetContent>
          </Sheet>
        ) : null}

        <div
          className={cn(
            'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
            mesaInFront && 'bg-background md:m-2 md:rounded-xl md:border md:border-border md:shadow-sm',
            mesaInFront && (!hideSidebar && sidebarOpen ? 'md:ml-0' : 'md:ml-2'),
            /* Teste: shell na frente — mesa também encapsulada (pílula) */
            shellInFront && 'gap-2 p-2 md:pt-2 md:pr-2 md:pb-2 md:pl-2',
          )}
        >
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
            sidebarOpen={sidebarOpen}
            shellSurface={shellInFront}
          />
          <main
            className={cn(
              'min-h-0 flex-1 overflow-auto overscroll-contain bg-background',
              shellInFront &&
                'rounded-xl border border-border shadow-sm',
            )}
          >
            {children}
          </main>
        </div>
      </div>
    </ShortcutsProvider>
  )
}

export { PageContainer }
