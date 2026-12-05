import { useRef } from 'react'

import { cn } from '../lib/cn'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '../components/drawer'
import { runOverlayRedirect, useUIStore, type DrawerConfig } from './store'

export function DrawerManager() {
  const drawers = useUIStore((state) => state.drawers)
  const closeDrawer = useUIStore((state) => state.closeDrawer)
  const actionBusy = useUIStore((state) => state.actionBusy)
  const hasAlert = useUIStore((state) => Boolean(state.alert))
  const pendingCloseRef = useRef<Set<string>>(new Set())

  const dismiss = (drawer: DrawerConfig) => {
    drawer.onClose?.()
    closeDrawer(drawer.id)
    runOverlayRedirect(drawer.redirectOnClose)
  }

  const requestDismiss = async (drawer: DrawerConfig) => {
    const state = useUIStore.getState()
    const blocked = Boolean(drawer.preventDismiss) || state.actionBusy || Boolean(state.alert)
    if (blocked || pendingCloseRef.current.has(drawer.id)) return

    if (!drawer.beforeClose) {
      dismiss(drawer)
      return
    }

    pendingCloseRef.current.add(drawer.id)
    try {
      const allowed = await drawer.beforeClose()
      if (allowed !== false) {
        dismiss(drawer)
      }
    } finally {
      pendingCloseRef.current.delete(drawer.id)
    }
  }

  return (
    <>
      {drawers.map((drawer) => {
        const blocked = Boolean(drawer.preventDismiss) || actionBusy || hasAlert
        return (
          <Drawer
            key={drawer.id}
            open={drawer.open}
            onOpenChange={(open) => {
              if (open || blocked) return
              void requestDismiss(drawer)
            }}
            dismissible={!blocked}
          >
            <DrawerContent
              className="overflow-hidden"
              onEscapeKeyDown={(event) => {
                if (blocked || drawer.beforeClose) {
                  event.preventDefault()
                  if (!blocked) void requestDismiss(drawer)
                }
              }}
            >
              <DrawerHeader className="shrink-0">
                <DrawerTitle>{drawer.title}</DrawerTitle>
                {drawer.description ? <DrawerDescription>{drawer.description}</DrawerDescription> : null}
              </DrawerHeader>
              <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain p-0.5 -m-0.5')}>
                {drawer.content}
              </div>
            </DrawerContent>
          </Drawer>
        )
      })}
    </>
  )
}
