import { useUIStore } from '@cristian-israel/ilumea_ui'
import { useCallback, useMemo } from 'react'

export type ConfirmOptions = {
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
}

/** Hard delete: texto padrão de permanente + botão destructive. Usa o Alert manager (`showAlert`). */
export type HardDeleteConfirmOptions = {
  title: string
  /**
   * Contexto do registro (ex.: `Plantão de 2026-12-13 · R$ 2.600,72`
   * ou `registro #6b2026af… em Alertas`).
   */
  context: string
  confirmLabel?: string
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

  /** Atalho para exclusão permanente (hard delete). */
  const confirmHardDelete = useCallback(
    (options: HardDeleteConfirmOptions) =>
      confirm({
        title: options.title,
        description: `${options.context}. Esta exclusão é permanente e não pode ser desfeita.`,
        confirmLabel: options.confirmLabel ?? 'Excluir definitivamente',
        destructive: true,
      }),
    [confirm],
  )

  return useMemo(() => ({ confirm, confirmHardDelete }), [confirm, confirmHardDelete])
}
