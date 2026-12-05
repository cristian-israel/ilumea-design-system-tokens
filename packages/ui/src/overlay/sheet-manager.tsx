import { useRef } from 'react'

import { cn } from '../lib/cn'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../components/sheet'
import { runOverlayRedirect, useUIStore, type SheetConfig } from './store'

export function SheetManager() {
  const sheets = useUIStore((state) => state.sheets)
  const closeSheet = useUIStore((state) => state.closeSheet)
  const actionBusy = useUIStore((state) => state.actionBusy)
  const hasAlert = useUIStore((state) => Boolean(state.alert))
  const pendingCloseRef = useRef<Set<string>>(new Set())

  const dismiss = (sheet: SheetConfig) => {
    sheet.onClose?.()
    closeSheet(sheet.id)
    runOverlayRedirect(sheet.redirectOnClose)
  }

  const requestDismiss = async (sheet: SheetConfig) => {
    const state = useUIStore.getState()
    const blocked = Boolean(sheet.preventDismiss) || state.actionBusy || Boolean(state.alert)
    if (blocked || pendingCloseRef.current.has(sheet.id)) return

    if (!sheet.beforeClose) {
      dismiss(sheet)
      return
    }

    pendingCloseRef.current.add(sheet.id)
    try {
      const allowed = await sheet.beforeClose()
      if (allowed !== false) {
        dismiss(sheet)
      }
    } finally {
      pendingCloseRef.current.delete(sheet.id)
    }
  }

  return (
    <>
      {sheets.map((sheet) => {
        const blocked = Boolean(sheet.preventDismiss) || actionBusy || hasAlert
        return (
          <Sheet
            key={sheet.id}
            open={sheet.open}
            onOpenChange={(open) => {
              if (open || blocked) return
              void requestDismiss(sheet)
            }}
          >
            <SheetContent
              side={sheet.side ?? 'right'}
              size={sheet.size ?? 'md'}
              className="overflow-hidden"
              onEscapeKeyDown={(event) => {
                if (blocked || sheet.beforeClose) {
                  event.preventDefault()
                  if (!blocked) void requestDismiss(sheet)
                }
              }}
              onPointerDownOutside={(event) => {
                if (blocked || sheet.beforeClose) {
                  event.preventDefault()
                  if (!blocked) void requestDismiss(sheet)
                }
              }}
            >
              <SheetHeader className="shrink-0">
                <SheetTitle>{sheet.title}</SheetTitle>
                {sheet.description ? <SheetDescription>{sheet.description}</SheetDescription> : null}
              </SheetHeader>
              <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain p-0.5 -m-0.5')}>
                {sheet.content}
              </div>
            </SheetContent>
          </Sheet>
        )
      })}
    </>
  )
}
