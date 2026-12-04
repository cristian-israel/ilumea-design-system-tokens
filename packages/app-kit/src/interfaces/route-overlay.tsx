import {
  useUIStore,
  type OverlaySize,
  type SheetSize,
} from '@ilumea/ui'
import { useEffect, useRef, type ReactNode } from 'react'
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
  const opened = useRef(false)

  useEffect(() => {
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
    opened.current = true

    return () => {
      if (!opened.current) return
      closeOverlay()
      opened.current = false
    }
    // Abre uma vez por mount da rota; content/title mudam via remount da sub-rota.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, listPath, kind])

  return null
}
