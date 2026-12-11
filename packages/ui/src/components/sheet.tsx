import { X } from 'lucide-react'
import { Dialog as SheetPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { iconClassName } from '../lib/icon'
import { overlayBackdropClassName } from '../lib/overlay-backdrop'
import { overlaySheetSizeClass, type SheetSize } from '../overlay/size'
import { Button } from './button'

const sideClass = {
  right: 'inset-y-0 right-0 h-full border-l border-border',
  left: 'inset-y-0 left-0 h-full border-r border-border',
  top: 'inset-x-0 top-0 border-b border-border',
  bottom: 'inset-x-0 bottom-0 border-t border-border',
} as const

export function Sheet(props: ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root {...props} />
}

export function SheetContent({
  className,
  children,
  side = 'right',
  size = 'md',
  showCloseButton = true,
  ...props
}: ComponentProps<typeof SheetPrimitive.Content> & {
  side?: keyof typeof sideClass
  size?: SheetSize
  showCloseButton?: boolean
}) {
  const horizontal = side === 'left' || side === 'right'
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Overlay className={overlayBackdropClassName} />
      <SheetPrimitive.Content
        data-surface="card"
        className={cn(
          'fixed z-50 flex flex-col gap-4 bg-popover p-4 text-popover-foreground shadow-lg outline-none',
          sideClass[side],
          horizontal ? overlaySheetSizeClass[size] : 'h-1/2',
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton ? (
          <SheetPrimitive.Close asChild>
            <Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Fechar">
              <X className={iconClassName.sm} aria-hidden />
            </Button>
          </SheetPrimitive.Close>
        ) : null}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  )
}

export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1 pr-8', className)} {...props} />
}

export function SheetTitle(props: ComponentProps<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className="font-heading text-title font-medium" {...props} />
}

export function SheetDescription(props: ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className="text-body text-muted-foreground" {...props} />
}
