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
  /** Como os filhos abrem na sidebar expandida: 'inline' (padrão) ou 'popover' (menu lateral). */
  childrenPresentation?: 'inline' | 'popover'
}

export type NavGroup = {
  id: string
  label?: string
  items: NavItem[]
}

/** Trecho do breadcrumb. O clique preenche a busca de rotas do shell com `label`. */
export type ShellBreadcrumb = {
  label: string
  /** Legado. O shell usa só `label` na busca de rotas. */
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
  /** Path da rota — usado na MobileBottomNav para pintar a aba Menu e a linha do drawer. */
  href?: string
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
  /** ISO / epoch parseável — usado só para ordenar (mais recentes / antigas). */
  receivedAt?: string | number
}

/** Mesmo formato de notificação; lista da caixa de entrada. */
export type ShellInboxItem = ShellNotification

/** Popover de lista no topbar. Ausente = não renderiza o botão. */
export type ShellTopbarList = {
  count?: number
  items?: ShellNotification[]
  emptyLabel?: string
  onMarkRead?: (id: string) => void
  onMarkAllRead?: () => void
}

export type LogoutPlacement = 'menu' | 'footer'

/** Item da barra inferior (mobile). Use no máximo 3 em `mobileNav.bar`. */
export type MobileNavItem = {
  id: string
  label: string
  href: string
  icon?: NavIcon
  /** Match exato do path (padrão: prefixo, útil em `/`). */
  end?: boolean
  badge?: string | number
  permission?: string
}

/**
 * Navegação mobile estilo Keeptime: até 3 rotas na barra + 4ª aba "Menu"
 * que abre um drawer com o restante (e ações como Sair).
 * No `md+` o AppShell continua com sidebar/mesa.
 */
export type MobileNavConfig = {
  bar: MobileNavItem[]
  menu?: MobileNavItem[]
  menuLabel?: string
  menuTitle?: string
}

export type AppShellProps = {
  nav: NavGroup[]
  /** Checagem de permissão; se omitida, usa `PermissionsProvider` (ou libera tudo). */
  can?: (permission: string) => boolean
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

  /** Sidebar expandida no desktop. Recolhida vira trilho de ícones (`--sidebar-width-collapsed`). */
  defaultSidebarOpen?: boolean
  hideSidebar?: boolean

  /**
   * Barra inferior no viewport mobile (abaixo de `md`). Campo / mobile-first.
   * Quando definida, o hamburger do topbar some no mobile.
   */
  mobileNav?: MobileNavConfig
}
