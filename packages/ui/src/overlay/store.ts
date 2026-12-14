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
  /** Intercepta dismiss (X, Esc, clique fora). Retorne false para manter o modal aberto. */
  beforeClose?: () => boolean | Promise<boolean>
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
  /** Intercepta dismiss (X, Esc, clique fora). Retorne false para manter o sheet aberto. */
  beforeClose?: () => boolean | Promise<boolean>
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
  /** Intercepta dismiss (Esc, arrastar, clique fora). Retorne false para manter o drawer aberto. */
  beforeClose?: () => boolean | Promise<boolean>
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

export type NoticeSeverity = 'info' | 'warning' | 'destructive'

/** Aviso em card, sem dialog. Um só botão. Fila de um por vez. */
export type NoticeConfig = {
  id: string
  title: ReactNode
  description?: ReactNode
  severity?: NoticeSeverity
  /** Rótulo curto de status, na mesma linha do título. */
  label?: ReactNode
  /** Rótulo do único botão. Padrão: Fechar. */
  actionLabel?: string
  /** `outline` para dispensar; o padrão confirma. */
  actionVariant?: 'default' | 'outline'
  /** Dispara só no clique do botão. `closeNotice` programático não chama. */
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
  notice: NoticeConfig | null
  noticeQueue: NoticeConfig[]
  /** Bloqueia dismiss de modal enquanto ActionDialog está ocupado. */
  actionBusy: boolean
  overlayNavigate: ((path: string) => void) | null
  setOverlayNavigate: (fn: ((path: string) => void) | null) => void
  setActionBusy: (busy: boolean) => void
  openModal: (modal: ModalConfig) => void
  /** Atualiza props de um modal aberto (ex.: `size` após carregar o conteúdo). */
  updateModal: (
    id: string,
    patch: Partial<Pick<ModalConfig, 'title' | 'description' | 'size' | 'preventDismiss' | 'className' | 'contentClassName'>>,
  ) => void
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
  showNotice: (notice: NoticeConfig) => void
  closeNotice: (id?: string) => void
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
  notice: null,
  noticeQueue: [],
  actionBusy: false,
  overlayNavigate: null,
  setOverlayNavigate: (fn) => set({ overlayNavigate: fn }),
  setActionBusy: (busy) => set({ actionBusy: busy }),
  openModal: (config) =>
    set((state) => {
      if (config.closeAllModals) return { modals: [{ ...config, open: true }] }
      if (state.modals.some((modal) => modal.id === config.id)) return state
      return { modals: [...state.modals, { ...config, open: true }] }
    }),
  updateModal: (id, patch) =>
    set((state) => ({
      modals: state.modals.map((modal) => (modal.id === id ? { ...modal, ...patch } : modal)),
    })),
  closeModal: (id) => set((state) => ({ modals: state.modals.filter((modal) => modal.id !== id) })),
  closeLastModal: () => set((state) => ({ modals: state.modals.slice(0, -1) })),
  closeAllModals: () => set({ modals: [] }),
  isModalOpen: (id) => get().modals.some((modal) => modal.id === id),
  openSheet: (config) =>
    set((state) => {
      if (state.sheets.some((sheet) => sheet.id === config.id)) return state
      return { sheets: [...state.sheets, { ...config, open: true }] }
    }),
  closeSheet: (id) => set((state) => ({ sheets: state.sheets.filter((sheet) => sheet.id !== id) })),
  closeLastSheet: () => set((state) => ({ sheets: state.sheets.slice(0, -1) })),
  closeAllSheets: () => set({ sheets: [] }),
  isSheetOpen: (id) => get().sheets.some((sheet) => sheet.id === id),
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
  resetAlertQueue: () => set({ alertQueue: [] }),
  showNotice: (data) => {
    const { notice, noticeQueue } = get()
    if (notice?.id === data.id) return
    if (noticeQueue.some((item) => item.id === data.id)) return
    if (!notice) set({ notice: data })
    else set({ noticeQueue: [...noticeQueue, data] })
  },
  closeNotice: (id) => {
    const { notice, noticeQueue } = get()
    if (id && notice?.id !== id) {
      set({ noticeQueue: noticeQueue.filter((item) => item.id !== id) })
      return
    }
    const next = noticeQueue[0] ?? null
    set({ notice: next, noticeQueue: next ? noticeQueue.slice(1) : [] })
  },
}))
