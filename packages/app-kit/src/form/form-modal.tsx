import { Button, DialogFooter, useUIStore, type OverlaySize } from '@ilumea/ui'
import type { ReactNode } from 'react'

export function FormModalLayout({
  children,
  busy,
  submitLabel = 'Salvar',
  cancelLabel = 'Cancelar',
  onCancel,
  onSubmit,
}: {
  children: ReactNode
  busy?: boolean
  submitLabel?: string
  cancelLabel?: string
  onCancel: () => void
  onSubmit: () => void | Promise<void>
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3">{children}</div>
      <DialogFooter>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="button" disabled={busy} onClick={onSubmit}>
          {busy ? 'Salvando…' : submitLabel}
        </Button>
      </DialogFooter>
    </div>
  )
}

export function openFormModal({
  id,
  title,
  description,
  content,
  size = 'md',
  onClose,
}: {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  size?: OverlaySize
  onClose?: () => void
}) {
  useUIStore.getState().openModal({
    id,
    title,
    description,
    content,
    size,
    preventDismiss: false,
    onClose,
  })
}

export function closeFormModal(id: string) {
  useUIStore.getState().closeModal(id)
}
