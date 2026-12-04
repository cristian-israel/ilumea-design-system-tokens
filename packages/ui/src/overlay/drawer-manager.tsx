import { cn } from '../lib/cn'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '../components/drawer'
import { runOverlayRedirect, useUIStore } from './store'

export function DrawerManager() {
  const drawers = useUIStore((state) => state.drawers)
  const closeDrawer = useUIStore((state) => state.closeDrawer)

  return (
    <>
      {drawers.map((drawer) => (
        <Drawer
          key={drawer.id}
          open={drawer.open}
          onOpenChange={(open) => {
            if (open || drawer.preventDismiss) return
            drawer.onClose?.()
            closeDrawer(drawer.id)
            runOverlayRedirect(drawer.redirectOnClose)
          }}
          dismissible={!drawer.preventDismiss}
        >
          <DrawerContent
            className="overflow-hidden"
            onEscapeKeyDown={(event) => {
              if (drawer.preventDismiss) event.preventDefault()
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
      ))}
    </>
  )
}
