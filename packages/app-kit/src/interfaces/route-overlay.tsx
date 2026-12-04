import {
  useUIStore,
  type OverlaySize,
  type SheetSize,
} from '@cristian-israel/ilumea_ui'
import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router'

type OverlayKind = 'modal' | 'sheet' | 'drawer'

type CloseFn = () => void

export type RouteOverlayGateProps = {
  id: string
  listPath: string
  title: ReactNode
  description?: ReactNode
  /** Conteúdo estático ou factory que recebe `close` (fecha overlay + volta à lista). */
  content: ReactNode | ((close: CloseFn) => ReactNode)
  kind?: OverlayKind
  size?: OverlaySize | SheetSize
  side?: 'left' | 'right' | 'top' | 'bottom'
  preventDismiss?: boolean
}

/**
 * Timers de close por id (módulo) — sobrevivem ao remount do Strict Mode.
 * Sem isso o cleanup fecha o overlay e o effect reabre → animação sobe/desce.
 */
const pendingCloseTimers = new Map<string, ReturnType<typeof setTimeout>>()

function cancelPendingClose(id: string) {
  const timer = pendingCloseTimers.get(id)
  if (timer == null) return
  clearTimeout(timer)
  pendingCloseTimers.delete(id)
}

function scheduleClose(id: string, close: () => void) {
  cancelPendingClose(id)
  pendingCloseTimers.set(
    id,
    setTimeout(() => {
      pendingCloseTimers.delete(id)
      close()
    }, 0),
  )
}

/**
 * Elemento de sub-rota que abre overlay no mount e volta à lista no dismiss.
 * Retorna null — o Dialog/Sheet/Drawer vive no manager do UIProvider.
 */
export function RouteOverlayGate({
  id,
  listPath,
  title,
  description,
  content,
  kind = 'modal',
  size = 'md',
  side = 'right',
  preventDismiss = false,
}: RouteOverlayGateProps) {
  const navigate = useNavigate()

  useEffect(() => {
    cancelPendingClose(id)

    const closeOverlay = () => {
      if (kind === 'sheet') {
        useUIStore.getState().closeSheet(id)
      } else if (kind === 'drawer') {
        useUIStore.getState().closeDrawer(id)
      } else {
        useUIStore.getState().closeModal(id)
      }
    }

    const closeToList: CloseFn = () => {
      cancelPendingClose(id)
      closeOverlay()
      navigate(listPath, { replace: true })
    }

    const body = typeof content === 'function' ? content(closeToList) : content

    if (kind === 'sheet') {
      useUIStore.getState().openSheet({
        id,
        title,
        description,
        content: body,
        size: size as SheetSize,
        side,
        preventDismiss,
        redirectOnClose: listPath,
      })
    } else if (kind === 'drawer') {
      useUIStore.getState().openDrawer({
        id,
        title,
        description,
        content: body,
        preventDismiss,
        redirectOnClose: listPath,
      })
    } else {
      useUIStore.getState().openModal({
        id,
        title,
        description,
        content: body,
        size: size as OverlaySize,
        preventDismiss,
        redirectOnClose: listPath,
      })
    }

    return () => {
      // Adia o close: no Strict Mode o effect remonta no mesmo tick e cancela.
      scheduleClose(id, closeOverlay)
    }
    // Abre uma vez por mount da rota; content/title mudam via remount da sub-rota.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, listPath, kind])

  return null
}
