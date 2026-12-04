import { cn } from '../lib/cn'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/dialog'
import { runOverlayRedirect, useUIStore } from './store'

export function ModalManager() {
  const modals = useUIStore((state) => state.modals)
  const closeModal = useUIStore((state) => state.closeModal)
  const actionBusy = useUIStore((state) => state.actionBusy)

  return (
    <>
      {modals.map((modal) => {
        const blocked = Boolean(modal.preventDismiss) || actionBusy
        const dismiss = () => {
          modal.onClose?.()
          closeModal(modal.id)
          runOverlayRedirect(modal.redirectOnClose)
        }
        return (
          <Dialog
            key={modal.id}
            open={modal.open}
            onOpenChange={(open) => {
              if (open || blocked) return
              dismiss()
            }}
          >
            <DialogContent
              size={modal.size ?? 'md'}
              showCloseButton={modal.showCloseButton ?? true}
              draggable={modal.draggable ?? true}
              className={modal.className}
              onEscapeKeyDown={(event) => {
                if (blocked) event.preventDefault()
              }}
              onPointerDownOutside={(event) => {
                if (blocked) event.preventDefault()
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
