import { useRef } from 'react'

import { cn } from '../lib/cn'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/dialog'
import { runOverlayRedirect, useUIStore, type ModalConfig } from './store'

export function ModalManager() {
  const modals = useUIStore((state) => state.modals)
  const closeModal = useUIStore((state) => state.closeModal)
  const actionBusy = useUIStore((state) => state.actionBusy)
  const hasAlert = useUIStore((state) => Boolean(state.alert))
  const pendingCloseRef = useRef<Set<string>>(new Set())

  const dismiss = (modal: ModalConfig) => {
    modal.onClose?.()
    closeModal(modal.id)
    runOverlayRedirect(modal.redirectOnClose)
  }

  const requestDismiss = async (modal: ModalConfig) => {
    const state = useUIStore.getState()
    const blocked = Boolean(modal.preventDismiss) || state.actionBusy || Boolean(state.alert)
    if (blocked || pendingCloseRef.current.has(modal.id)) return

    if (!modal.beforeClose) {
      dismiss(modal)
      return
    }

    pendingCloseRef.current.add(modal.id)
    try {
      const allowed = await modal.beforeClose()
      if (allowed !== false) {
        dismiss(modal)
      }
    } finally {
      pendingCloseRef.current.delete(modal.id)
    }
  }

  return (
    <>
      {modals.map((modal) => {
        const blocked = Boolean(modal.preventDismiss) || actionBusy || hasAlert
        return (
          <Dialog
            key={modal.id}
            open={modal.open}
            onOpenChange={(open) => {
              if (open || blocked) return
              void requestDismiss(modal)
            }}
          >
            <DialogContent
              size={modal.size ?? 'md'}
              showCloseButton={modal.showCloseButton ?? true}
              draggable={modal.draggable ?? true}
              className={modal.className}
              onEscapeKeyDown={(event) => {
                if (blocked || modal.beforeClose) {
                  event.preventDefault()
                  if (!blocked) void requestDismiss(modal)
                }
              }}
              onPointerDownOutside={(event) => {
                if (blocked || modal.beforeClose) {
                  event.preventDefault()
                  if (!blocked) void requestDismiss(modal)
                }
              }}
            >
              <DialogHeader className="shrink-0">
                <DialogTitle>{modal.title}</DialogTitle>
                {modal.description ? <DialogDescription>{modal.description}</DialogDescription> : null}
              </DialogHeader>
              <div
                className={cn(
                  'min-h-0 flex-1 overflow-y-auto overscroll-contain p-0.5 -m-0.5',
                  modal.contentClassName,
                )}
              >
                {modal.content}
              </div>
            </DialogContent>
          </Dialog>
        )
      })}
    </>
  )
}
