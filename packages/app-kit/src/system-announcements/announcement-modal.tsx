import { Badge, Button, useUIStore } from '@cristian-israel/ilumea_ui'

import type { SystemAnnouncementItem, SystemAnnouncementSeverity } from './types'

const SEVERITY_LABEL: Record<SystemAnnouncementSeverity, string> = {
  info: 'Informativo',
  warning: 'Aviso / Manutenção',
  destructive: 'Urgente',
}

export type OpenSystemAnnouncementModalOptions = {
  modalId?: string
  onAcknowledge?: () => void
}

function AnnouncementBody({
  item,
  onAcknowledge,
  onClose,
}: {
  item: SystemAnnouncementItem
  onAcknowledge?: () => void
  onClose: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <Badge variant={item.severity}>{SEVERITY_LABEL[item.severity]}</Badge>
      <p className="whitespace-pre-wrap text-body text-foreground">{item.message}</p>
      <div className="flex justify-end">
        <Button type="button" onClick={onAcknowledge ?? onClose}>
          {onAcknowledge ? 'Entendi' : 'Fechar'}
        </Button>
      </div>
    </div>
  )
}

export function openSystemAnnouncementModal(
  item: SystemAnnouncementItem,
  options?: OpenSystemAnnouncementModalOptions,
) {
  const id = options?.modalId ?? `system-announcement-${item.id}`
  let settled = false

  const acknowledge = () => {
    if (settled) return
    settled = true
    options?.onAcknowledge?.()
    useUIStore.getState().closeModal(id)
  }

  useUIStore.getState().openModal({
    id,
    title: item.title,
    size: 'md',
    onClose: () => {
      if (!options?.onAcknowledge || settled) return
      settled = true
      options.onAcknowledge()
    },
    content: (
      <AnnouncementBody
        item={item}
        onAcknowledge={options?.onAcknowledge ? acknowledge : undefined}
        onClose={() => useUIStore.getState().closeModal(id)}
      />
    ),
  })
}
