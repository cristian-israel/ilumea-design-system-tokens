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
  /** Remetente, na caixa de entrada. */
  from?: string
  /** Quando chegou, já formatado pela tela. */
  at?: string
}

/** Mesmo formato de notificação; lista da caixa de entrada. */
export type ShellInboxItem = ShellNotification

/** Popover de lista no topbar. Ausente = não renderiza o botão. */
export type ShellTopbarList = {
  count?: number
  items?: ShellNotification[]
  emptyLabel?: string
}

export type LogoutPlacement = 'menu' | 'footer'

/** Quem “fica na frente” no layout: shell flutuante ou mesa inset. */
export type ShellElevation = 'shell' | 'mesa'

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
  /** Opcional. Sem prop, o sino some. */
  notifications?: ShellTopbarList
  /** Opcional. Sem prop, a caixa de entrada some. */
  inbox?: ShellTopbarList

  /**
   * `shell` — sidebar flutua; mesa colada no fundo; header da mesa usa fundo do shell.
   * `mesa` — mesa flutua sobre o fundo do shell (inset).
   */
  elevation?: ShellElevation

  /** Sidebar aberta no desktop. Fechada some por completo. */
  defaultSidebarOpen?: boolean
  hideSidebar?: boolean
}
