import { Drawer as DrawerPrimitive } from 'vaul'
import type { ComponentProps } from 'react'

import { cn } from '../lib/cn'
import { overlayBackdropClassName } from '../lib/overlay-backdrop'

export function Drawer(props: ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root {...props} />
}

export function DrawerContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay className={overlayBackdropClassName} />
      <DrawerPrimitive.Content
        data-surface="card"
        className={cn(
          'fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-lg border border-border bg-popover p-4 text-popover-foreground',
          className,
        )}
        {...props}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-muted" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  )
}

export function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-1', className)} {...props} />
}

export function DrawerTitle(props: ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title className="font-heading text-title font-medium" {...props} />
}

export function DrawerDescription(props: ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description className="text-body text-muted-foreground" {...props} />
}
