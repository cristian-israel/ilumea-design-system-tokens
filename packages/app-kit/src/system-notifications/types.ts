import type { SystemAudienceOptions } from '../system/system-audience'

export const SYSTEM_NOTIFICATION_TITLE_LIMIT = { min: 3, max: 80 } as const
export const SYSTEM_NOTIFICATION_MESSAGE_LIMIT = { min: 10, max: 500 } as const

export type { SystemAudienceOptions }

export type SystemNotificationItem = {
  id: string
  title: string
  message: string
  createdAt: string
  authorName?: string | null
  /** Quantidade de pessoas que receberam no sino. */
  recipientCount?: number
  hrefInternal?: string | null
  hrefExternal?: string | null
  /** Vazio significa todo mundo. */
  cargoIds?: number[]
  setorIds?: number[]
  userIds?: number[]
}

export type CreateSystemNotificationInput = {
  title: string
  message: string
  /** Path absoluto da app, ex. `/preferencias`. */
  hrefInternal?: string | null
  /** URL http(s). */
  hrefExternal?: string | null
  cargoIds?: number[]
  setorIds?: number[]
  userIds?: number[]
}

export type SystemNotificationsPermissions = {
  create?: string
  delete?: string
}

export type SystemNotificationsPanelProps = {
  title?: string
  description?: string
  className?: string
  items: SystemNotificationItem[]
  isLoading?: boolean
  /** Formulário pede cargo, setor e usuário. Vazio fica visível para todos. */
  audience?: boolean
  /** Labels do MultiSelect / coluna Público. Sem options, o bloco de público não aparece. */
  audienceOptions?: SystemAudienceOptions
  permissions?: SystemNotificationsPermissions
  /** `false` em páginas que já têm conteúdo abaixo da tabela. Padrão: `true`. */
  fillHeight?: boolean
  /**
   * Deep link de criação (modo rota → overlay).
   * Quando informado, o botão Novo navega; o host monta o formulário com `RouteOverlayGate`.
   * Sem `createHref`, e com `onCreate`, o painel abre `openSystemNotificationFormModal`.
   */
  createHref?: string
  onRefresh?: () => void | Promise<void>
  onCreate?: (input: CreateSystemNotificationInput) => Promise<void>
  onDelete?: (item: SystemNotificationItem) => Promise<void>
}
