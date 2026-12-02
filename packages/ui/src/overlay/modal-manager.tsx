import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../components/dialog'
import { useUIStore } from './store'

export function ModalManager() {
  const modals = useUIStore((state) => state.modals)
  const closeModal = useUIStore((state) => state.closeModal)

  return (
    <>
      {modals.map((modal) => {
        const dismiss = () => {
          modal.onClose?.()
          closeModal(modal.id)
        }
        return (
          <Dialog
            key={modal.id}
            open={modal.open}
            onOpenChange={(open) => {
              if (open || modal.preventDismiss) return
              dismiss()
            }}
          >
            <DialogContent
              size={modal.size ?? 'md'}
              showCloseButton={modal.showCloseButton ?? true}
              draggable={modal.draggable ?? true}
              onEscapeKeyDown={(event) => {
                if (modal.preventDismiss) event.preventDefault()
              }}
              onPointerDownOutside={(event) => {
                if (modal.preventDismiss) event.preventDefault()
              }}
            >
              <DialogHeader>
                <DialogTitle>{modal.title}</DialogTitle>
                {modal.description ? <DialogDescription>{modal.description}</DialogDescription> : null}
              </DialogHeader>
              {modal.content}
            </DialogContent>
          </Dialog>
        )
      })}
    </>
  )
}
