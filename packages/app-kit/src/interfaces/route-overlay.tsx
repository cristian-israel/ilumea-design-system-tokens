import {
  useUIStore,
  type OverlaySize,
  type SheetSize,
} from '@ilumea/ui'
import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router'

type OverlayKind = 'modal' | 'sheet'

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
 * Elemento de sub-rota que abre overlay no mount e volta à lista no dismiss.
 * Retorna null — o Dialog/Sheet vive no ModalManager / SheetManager.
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
  const opened = useRef(false)

  useEffect(() => {
    const closeToList: CloseFn = () => {
      if (kind === 'sheet') {
        useUIStore.getState().closeSheet(id)
      } else {
        useUIStore.getState().closeModal(id)
      }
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
        onClose: () => navigate(listPath, { replace: true }),
      })
    } else {
      useUIStore.getState().openModal({
        id,
        title,
        description,
        content: body,
        size: size as OverlaySize,
        preventDismiss,
        onClose: () => navigate(listPath, { replace: true }),
      })
    }
    opened.current = true

    return () => {
      if (!opened.current) return
      if (kind === 'sheet') {
        useUIStore.getState().closeSheet(id)
      } else {
        useUIStore.getState().closeModal(id)
      }
      opened.current = false
    }
    // Abre uma vez por mount da rota; content/title mudam via remount da sub-rota.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, listPath, kind])

  return null
}
