import type { ComponentType, ReactNode, SVGProps } from 'react'

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>

export type NavItem = {
  id: string
  label: string
  href?: string
  icon?: NavIcon
  permission?: string
  badge?: string | number
  children?: NavItem[]
}

export type NavGroup = {
  id: string
  label?: string
  items: NavItem[]
}

export type ShellBreadcrumb = {
  label: string
  href?: string
}

export type ShellHeaderMenuItem = {
  id: string
  label: string
  onSelect: () => void
}

export type ShellUserMenuItem = {
  id: string
  label: string
  onSelect: () => void
  destructive?: boolean
}

export type ShellNotification = {
  id: string
  title: string
  description?: string
  read?: boolean
  onSelect?: () => void
}

export type LogoutPlacement = 'menu' | 'footer'

export type AppShellProps = {
  nav: NavGroup[]
  can: (permission: string) => boolean
  currentPath: string
  onNavigate: (href: string) => void
  children: ReactNode

  brandName: string
  brandLogo?: ReactNode
  headerMenu?: ShellHeaderMenuItem[]

  user: {
    title: string
    subtitle?: string
    photoUrl?: string
    initials?: string
  }
  userMenu?: ShellUserMenuItem[]
  onLogout?: () => void
  logoutPlacement?: LogoutPlacement

  title?: ReactNode
  breadcrumbs?: ShellBreadcrumb[]
  topbarActions?: ReactNode
  notifications?: {
    count?: number
    items?: ShellNotification[]
    emptyLabel?: string
  }

  /** Sidebar aberta no desktop. Fechada some por completo. */
  defaultSidebarOpen?: boolean
  hideSidebar?: boolean
}
