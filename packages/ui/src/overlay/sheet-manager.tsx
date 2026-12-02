import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../components/sheet'
import { runOverlayRedirect, useUIStore } from './store'

export function SheetManager() {
  const sheets = useUIStore((state) => state.sheets)
  const closeSheet = useUIStore((state) => state.closeSheet)

  return (
    <>
      {sheets.map((sheet) => (
        <Sheet
          key={sheet.id}
          open={sheet.open}
          onOpenChange={(open) => {
            if (open || sheet.preventDismiss) return
            sheet.onClose?.()
            closeSheet(sheet.id)
            runOverlayRedirect(sheet.redirectOnClose)
          }}
        >
          <SheetContent
            side={sheet.side ?? 'right'}
            size={sheet.size ?? 'md'}
            onEscapeKeyDown={(event) => {
              if (sheet.preventDismiss) event.preventDefault()
            }}
            onPointerDownOutside={(event) => {
              if (sheet.preventDismiss) event.preventDefault()
            }}
          >
            <SheetHeader>
              <SheetTitle>{sheet.title}</SheetTitle>
              {sheet.description ? <SheetDescription>{sheet.description}</SheetDescription> : null}
            </SheetHeader>
            {sheet.content}
          </SheetContent>
        </Sheet>
      ))}
    </>
  )
}
