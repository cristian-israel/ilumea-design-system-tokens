import { useUIStore } from '@cristian-israel/ilumea_ui'

import type { SystemAnnouncementItem } from './types'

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
      actionLabel: options?.onAcknowledge ? 'Entendi' : 'Fechar',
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
