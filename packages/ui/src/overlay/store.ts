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
  onClose?: () => void
}

export type DrawerConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  content: ReactNode
  preventDismiss?: boolean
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
  actions?: AlertAction[]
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
  openModal: (modal: ModalConfig) => void
  closeModal: (id: string) => void
  closeLastModal: () => void
  closeAllModals: () => void
  openSheet: (sheet: SheetConfig) => void
  closeSheet: (id: string) => void
  closeLastSheet: () => void
  closeAllSheets: () => void
  openDrawer: (drawer: DrawerConfig) => void
  closeDrawer: (id: string) => void
  closeLastDrawer: () => void
  closeAllDrawers: () => void
  showAlert: (alert: AlertConfig) => void
  closeAlert: () => void
}

export const useUIStore = create<UIStore>((set, get) => ({
  modals: [],
  sheets: [],
  drawers: [],
  alert: null,
  alertQueue: [],
  openModal: (config) =>
    set((state) => {
      if (config.closeAllModals) return { modals: [{ ...config, open: true }] }
      if (state.modals.some((modal) => modal.id === config.id)) return state
      return { modals: [...state.modals, { ...config, open: true }] }
    }),
  closeModal: (id) => set((state) => ({ modals: state.modals.filter((modal) => modal.id !== id) })),
  closeLastModal: () => set((state) => ({ modals: state.modals.slice(0, -1) })),
  closeAllModals: () => set({ modals: [] }),
  openSheet: (config) =>
    set((state) => {
      if (state.sheets.some((sheet) => sheet.id === config.id)) return state
      return { sheets: [...state.sheets, { ...config, open: true }] }
    }),
  closeSheet: (id) => set((state) => ({ sheets: state.sheets.filter((sheet) => sheet.id !== id) })),
  closeLastSheet: () => set((state) => ({ sheets: state.sheets.slice(0, -1) })),
  closeAllSheets: () => set({ sheets: [] }),
  openDrawer: (config) =>
    set((state) => {
      if (state.drawers.some((drawer) => drawer.id === config.id)) return state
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
}))
