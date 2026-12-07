import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { Toaster } from '../components/sonner'
import { TooltipProvider } from '../components/tooltip'
import { useIsMobileViewport } from '../lib/use-is-mobile-viewport'
import { usePreferencesStore } from '../preferences/store'
import { AlertManager } from './alert-manager'
import { DrawerManager } from './drawer-manager'
import { ModalManager } from './modal-manager'
import { NoticeManager } from './notice-manager'
import { SheetManager } from './sheet-manager'
import { useUIStore } from './store'

const MOBILE_TOAST_POSITION = 'top-center' as const

function PreferencesEffects() {
  const hydrate = usePreferencesStore((state) => state.hydrate)
  const mode = usePreferencesStore((state) => state.preferences.mode)
  const toastPosition = usePreferencesStore((state) => state.preferences.toastPosition)
  const resolvedMode = usePreferencesStore((state) => state.resolvedMode)
  const isMobile = useIsMobileViewport()
  const position = isMobile ? MOBILE_TOAST_POSITION : toastPosition

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (mode !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => usePreferencesStore.getState().hydrate()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [mode])

  return <Toaster key={`${resolvedMode}-${position}`} theme={resolvedMode} position={position} />
}

export type UIProviderProps = {
  children: ReactNode
  /** Navigate com replace para `redirectOnClose` de modal/sheet/alert. */
  onOverlayRedirect?: (path: string) => void
}

export function UIProvider({ children, onOverlayRedirect }: UIProviderProps) {
  useEffect(() => {
    useUIStore.getState().setOverlayNavigate(onOverlayRedirect ?? null)
    return () => useUIStore.getState().setOverlayNavigate(null)
  }, [onOverlayRedirect])

  return (
    <TooltipProvider>
      {children}
      <SheetManager />
      <DrawerManager />
      <ModalManager />
      <AlertManager />
      <NoticeManager />
      <PreferencesEffects />
    </TooltipProvider>
  )
}
