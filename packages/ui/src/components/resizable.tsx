import { GripVertical } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Group, Panel, Separator } from 'react-resizable-panels'

import { cn } from '../lib/cn'

export function ResizablePanelGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return (
    <Group
      className={cn('flex h-full w-full data-[orientation=vertical]:flex-col', className)}
      {...props}
    />
  )
}

export function ResizablePanel({ className, ...props }: ComponentProps<typeof Panel>) {
  return <Panel className={cn('min-h-0 min-w-0', className)} {...props} />
}

export function ResizableHandle({
  withHandle,
  className,
  ...props
}: ComponentProps<typeof Separator> & {
  withHandle?: boolean
}) {
  return (
    <Separator
      className={cn(
        'group relative z-10 flex shrink-0 items-center justify-center bg-border transition-colors hover:bg-primary/20 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none',
        'aria-[orientation=horizontal]:h-2 aria-[orientation=horizontal]:w-full',
        'aria-[orientation=vertical]:h-full aria-[orientation=vertical]:w-2',
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div className="z-10 flex h-8 w-3 items-center justify-center rounded-sm border border-border bg-border shadow-sm [[aria-orientation=horizontal]_&]:h-3 [[aria-orientation=horizontal]_&]:w-8">
          <GripVertical className="size-2.5 [[aria-orientation=horizontal]_&]:rotate-90" />
        </div>
      ) : null}
    </Separator>
  )
}
