import type { ReactNode } from 'react'
import { create } from 'zustand'

import type { OverlaySize, SheetSize } from './size'

type Side = 'left' | 'right' | 'top' | 'bottom'

export type ModalConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  size?: OverlaySize
  showCloseButton?: boolean
  /** Botão Mover ao lado de Fechar. Padrão true. */
  draggable?: boolean
  preventDismiss?: boolean
  closeAllModals?: boolean
  className?: string
  contentClassName?: string
  /** Path para navigate(replace) no dismiss. Requer `onOverlayRedirect` no UIProvider. */
  redirectOnClose?: string
  onClose?: () => void
}

export type SheetConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  side?: Side
  size?: SheetSize
  preventDismiss?: boolean
  redirectOnClose?: string
  onClose?: () => void
}

export type DrawerConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  preventDismiss?: boolean
  /** Path para navigate(replace) no dismiss. Requer `onOverlayRedirect` no UIProvider. */
  redirectOnClose?: string
  onClose?: () => void
}

export type AlertAction = {
  label: string
  onClick: () => void
  variant?: 'default' | 'destructive' | 'outline'
  keepAlertOpen?: boolean
}

export type AlertConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  content?: ReactNode
  /** Esconde o botão Fechar padrão quando há actions. */
  hiddenButtonClose?: boolean
  actions?: AlertAction[]
  redirectOnClose?: string
  onClose?: () => void
}

type ModalState = ModalConfig & { open: boolean }
type SheetState = SheetConfig & { open: boolean }
type DrawerState = DrawerConfig & { open: boolean }

type UIStore = {
  modals: ModalState[]
  sheets: SheetState[]
  drawers: DrawerState[]
  alert: AlertConfig | null
  alertQueue: AlertConfig[]
  /** Bloqueia dismiss de modal enquanto ActionDialog está ocupado. */
  actionBusy: boolean
  overlayNavigate: ((path: string) => void) | null
  setOverlayNavigate: (fn: ((path: string) => void) | null) => void
  setActionBusy: (busy: boolean) => void
  openModal: (modal: ModalConfig) => void
  closeModal: (id: string) => void
  closeLastModal: () => void
  closeAllModals: () => void
  isModalOpen: (id: string) => boolean
  openSheet: (sheet: SheetConfig) => void
  closeSheet: (id: string) => void
  closeLastSheet: () => void
  closeAllSheets: () => void
  isSheetOpen: (id: string) => boolean
  openDrawer: (drawer: DrawerConfig) => void
  closeDrawer: (id: string) => void
  closeLastDrawer: () => void
  closeAllDrawers: () => void
  showAlert: (alert: AlertConfig) => void
  closeAlert: () => void
  resetAlertQueue: () => void
}

export function runOverlayRedirect(redirectOnClose?: string) {
  if (!redirectOnClose) return
  useUIStore.getState().overlayNavigate?.(redirectOnClose)
}

export const useUIStore = create<UIStore>((set, get) => ({
  modals: [],
  sheets: [],
  drawers: [],
  alert: null,
  alertQueue: [],
  actionBusy: false,
  overlayNavigate: null,
  setOverlayNavigate: (fn) => set({ overlayNavigate: fn }),
  setActionBusy: (busy) => set({ actionBusy: busy }),
  openModal: (config) =>
    set((state) => {
      if (config.closeAllModals) return { modals: [{ ...config, open: true }] }
      const index = state.modals.findIndex((modal) => modal.id === config.id)
      if (index >= 0) {
        const modals = [...state.modals]
        modals[index] = { ...config, open: true }
        return { modals }
      }
      return { modals: [...state.modals, { ...config, open: true }] }
    }),
  closeModal: (id) => set((state) => ({ modals: state.modals.filter((modal) => modal.id !== id) })),
  closeLastModal: () => set((state) => ({ modals: state.modals.slice(0, -1) })),
  closeAllModals: () => set({ modals: [] }),
  isModalOpen: (id) => get().modals.some((modal) => modal.id === id),
  openSheet: (config) =>
    set((state) => {
      const index = state.sheets.findIndex((sheet) => sheet.id === config.id)
      if (index >= 0) {
        const sheets = [...state.sheets]
        sheets[index] = { ...config, open: true }
        return { sheets }
      }
      return { sheets: [...state.sheets, { ...config, open: true }] }
    }),
  closeSheet: (id) => set((state) => ({ sheets: state.sheets.filter((sheet) => sheet.id !== id) })),
  closeLastSheet: () => set((state) => ({ sheets: state.sheets.slice(0, -1) })),
  closeAllSheets: () => set({ sheets: [] }),
  isSheetOpen: (id) => get().sheets.some((sheet) => sheet.id === id),
  openDrawer: (config) =>
    set((state) => {
      const index = state.drawers.findIndex((drawer) => drawer.id === config.id)
      if (index >= 0) {
        const drawers = [...state.drawers]
        drawers[index] = { ...config, open: true }
        return { drawers }
      }
      return { drawers: [...state.drawers, { ...config, open: true }] }
    }),
  closeDrawer: (id) =>
    set((state) => ({ drawers: state.drawers.filter((drawer) => drawer.id !== id) })),
  closeLastDrawer: () => set((state) => ({ drawers: state.drawers.slice(0, -1) })),
  closeAllDrawers: () => set({ drawers: [] }),
  showAlert: (data) => {
    const { alert, alertQueue } = get()
    if (alert?.id === data.id) return
    if (alertQueue.some((item) => item.id === data.id)) return
    if (!alert) set({ alert: data })
    else set({ alertQueue: [...alertQueue, data] })
  },
  closeAlert: () => {
    const { alertQueue } = get()
    const next = alertQueue[0] ?? null
    set({ alert: next, alertQueue: next ? alertQueue.slice(1) : [] })
  },
  resetAlertQueue: () => set({ alertQueue: [] }),
}))
