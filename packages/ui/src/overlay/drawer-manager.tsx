import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '../components/drawer'
import { useUIStore } from './store'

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
          }}
          dismissible={!drawer.preventDismiss}
        >
          <DrawerContent
            onEscapeKeyDown={(event) => {
              if (drawer.preventDismiss) event.preventDefault()
            }}
          >
            <DrawerHeader>
              <DrawerTitle>{drawer.title}</DrawerTitle>
              {drawer.description ? <DrawerDescription>{drawer.description}</DrawerDescription> : null}
            </DrawerHeader>
            {drawer.content}
          </DrawerContent>
        </Drawer>
      ))}
    </>
  )
}
