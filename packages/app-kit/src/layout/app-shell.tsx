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
  defaultSidebarOpen = true,
  hideSidebar = false,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen)
  const [mobileOpen, setMobileOpen] = useState(false)
  const groups = useMemo(() => filterNavGroups(nav, can), [nav, can])

  const navigate = (href: string) => {
    onNavigate(href)
    setMobileOpen(false)
  }

  return (
    <ShortcutsProvider
      can={can}
      onToggleSidebar={hideSidebar ? undefined : () => setSidebarOpen((value) => !value)}
    >
      <div className="fixed inset-0 flex overflow-hidden overscroll-none bg-sidebar text-foreground">
        {!hideSidebar ? (
          <aside
            className={cn(
              'hidden h-full min-h-0 shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width,opacity] duration-[var(--duration-base)] ease-[var(--ease-out)] md:flex',
              sidebarOpen
                ? 'w-[var(--sidebar-width)] opacity-100'
                : 'pointer-events-none w-0 overflow-hidden opacity-0',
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

        {/* Mesa operacional — flutua sobre o fundo do shell (padrão inset do CRM) */}
        <div
          className={cn(
            'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background',
            'md:m-2 md:rounded-xl md:border md:border-border md:shadow-sm',
            !hideSidebar && sidebarOpen ? 'md:ml-0' : 'md:ml-2',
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
          />
          {/* Conteúdo — overscroll-contain evita encadear scroll no body/shell */}
          <main className="min-h-0 flex-1 overflow-auto overscroll-contain">{children}</main>
        </div>
      </div>
    </ShortcutsProvider>
  )
}

export { PageContainer }
