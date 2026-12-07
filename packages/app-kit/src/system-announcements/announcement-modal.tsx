import { useUIStore } from '@cristian-israel/ilumea_ui'

import type { SystemAnnouncementItem, SystemAnnouncementSeverity } from './types'

const SEVERITY_LABEL: Record<SystemAnnouncementSeverity, string> = {
  info: 'Informativo',
  warning: 'Aviso',
  destructive: 'Urgente',
}

export type OpenSystemAnnouncementModalOptions = {
  modalId?: string
  onAcknowledge?: () => void
  /**
   * Adia a abertura para o próximo tick.
   * Padrão true: o menu da linha fecha no mesmo clique e roubaria o foco do botão do aviso.
   */
  defer?: boolean
}

export function openSystemAnnouncementModal(
  item: SystemAnnouncementItem,
  options?: OpenSystemAnnouncementModalOptions,
): () => void {
  const id = options?.modalId ?? `system-announcement-${item.id}`
  let settled = false

  const open = () => {
    useUIStore.getState().showNotice({
      id,
      title: item.title,
      description: item.message,
      severity: item.severity,
      label: SEVERITY_LABEL[item.severity],
      actionLabel: options?.onAcknowledge ? 'Entendi' : 'Fechar',
      actionVariant: options?.onAcknowledge ? 'default' : 'outline',
      onClose: () => {
        if (!options?.onAcknowledge || settled) return
        settled = true
        options.onAcknowledge()
      },
    })
  }

  if (options?.defer === false) {
    open()
    return () => undefined
  }

  const timer = window.setTimeout(open, 0)
  return () => window.clearTimeout(timer)
}
