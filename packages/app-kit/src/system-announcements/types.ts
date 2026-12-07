export const SYSTEM_ANNOUNCEMENT_TITLE_LIMIT = { min: 3, max: 80 } as const
export const SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT = { min: 10, max: 500 } as const

export type SystemAnnouncementSeverity = 'info' | 'warning' | 'destructive'

export type SystemAnnouncementDeliveryMode = 'instant' | 'persistent'

export type SystemAnnouncementTargetOption = {
  value: string
  label: string
}

export type SystemAnnouncementItem = {
  id: string
  title: string
  message: string
  severity: SystemAnnouncementSeverity
  deliveryMode: SystemAnnouncementDeliveryMode
  targets?: string[]
  isActive: boolean
  expiresAt?: string | null
  seenCount?: number
  createdAt: string
  authorName?: string | null
}

export type CreateSystemAnnouncementInput = {
  title: string
  message: string
  severity: SystemAnnouncementSeverity
  deliveryMode: SystemAnnouncementDeliveryMode
  durationMinutes?: number | null
  targets?: string[]
}

export type SystemAnnouncementsPermissions = {
  create?: string
  close?: string
  delete?: string
}

export function isAnnouncementVigente(
  item: Pick<SystemAnnouncementItem, 'deliveryMode' | 'isActive' | 'expiresAt'>,
) {
  if (item.deliveryMode !== 'persistent' || !item.isActive) return false
  if (!item.expiresAt) return true
  const expires = Date.parse(item.expiresAt)
  if (!Number.isFinite(expires)) return true
  return expires > Date.now()
}

export type SystemAnnouncementsPanelProps = {
  title?: string
  description?: string
  className?: string
  items: SystemAnnouncementItem[]
  isLoading?: boolean
  /** Quando `false`, o formulário só oferece entrega por vigência. Padrão: `true`. */
  supportsInstantOnly?: boolean
  targetOptions?: SystemAnnouncementTargetOption[]
  permissions?: SystemAnnouncementsPermissions
  /** `false` em páginas que já têm conteúdo abaixo da tabela. Padrão: `true`. */
  fillHeight?: boolean
  onRefresh?: () => void | Promise<void>
  onCreate?: (input: CreateSystemAnnouncementInput) => Promise<void>
  onClose?: (item: SystemAnnouncementItem) => Promise<void>
  onDelete?: (item: SystemAnnouncementItem) => Promise<void>
}
