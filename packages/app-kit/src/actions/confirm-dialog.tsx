import { useUIStore } from '@cristian-israel/ilumea_ui'
import { useCallback, useMemo } from 'react'

export type ConfirmOptions = {
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
}

const CONFIRM_ID = 'confirm'

function confirmBusy() {
  const { alert, alertQueue } = useUIStore.getState()
  return alert?.id === CONFIRM_ID || alertQueue.some((item) => item.id === CONFIRM_ID)
}

export function useConfirmDialog() {
  const confirm = useCallback((options: ConfirmOptions) => {
    if (confirmBusy()) {
      return Promise.resolve(false)
    }

    return new Promise<boolean>((resolve) => {
      let settled = false
      const finish = (value: boolean) => {
        if (settled) return
        settled = true
        resolve(value)
      }

      window.setTimeout(() => {
        if (confirmBusy()) {
          finish(false)
          return
        }

        useUIStore.getState().showAlert({
          id: CONFIRM_ID,
          title: options.title,
          description: options.description,
          hiddenButtonClose: true,
          onClose: () => finish(false),
          actions: [
            {
              label: 'Cancelar',
              variant: 'outline',
              onClick: () => finish(false),
            },
            {
              label: options.confirmLabel ?? 'Confirmar',
              variant: options.destructive ? 'destructive' : 'default',
              onClick: () => finish(true),
            },
          ],
        })
      }, 0)
    })
  }, [])

  return useMemo(() => ({ confirm }), [confirm])
}
