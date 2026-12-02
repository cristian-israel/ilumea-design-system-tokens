import { useEffect } from 'react'
import type { ReactNode } from 'react'

import { Toaster } from '../components/sonner'
import { TooltipProvider } from '../components/tooltip'
import { usePreferencesStore } from '../preferences/store'
import { AlertManager } from './alert-manager'
import { DrawerManager } from './drawer-manager'
import { ModalManager } from './modal-manager'
import { SheetManager } from './sheet-manager'
import { useUIStore } from './store'

function PreferencesEffects() {
  const hydrate = usePreferencesStore((state) => state.hydrate)
  const mode = usePreferencesStore((state) => state.preferences.mode)
  const toastPosition = usePreferencesStore((state) => state.preferences.toastPosition)
  const resolvedMode = usePreferencesStore((state) => state.resolvedMode)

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

  return <Toaster key={`${resolvedMode}-${toastPosition}`} theme={resolvedMode} position={toastPosition} />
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
      <PreferencesEffects />
    </TooltipProvider>
  )
}
