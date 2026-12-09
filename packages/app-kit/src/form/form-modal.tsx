import { DialogFooter, useUIStore, type OverlaySize } from '@cristian-israel/ilumea_ui'
import type { ReactNode } from 'react'

import { FormActions, type FormActionsProps } from './form-actions'
import { FormBody, type FormCols } from './form-body'

export type FormModalLayoutProps = {
  children: ReactNode
  cols?: FormCols
  actions: FormActionsProps
}

/** Adapter modal: FormBody + FormActions no DialogFooter (única fileira). */
export function FormModalLayout({ children, cols = 1, actions }: FormModalLayoutProps) {
  return (
    <div className="flex flex-col gap-4">
      <FormBody cols={cols} className="max-w-none">
        {children}
      </FormBody>
      <DialogFooter className="sticky bottom-0 z-10 bg-popover pt-1">
        <FormActions showCancel={false} {...actions} className="w-full" />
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
