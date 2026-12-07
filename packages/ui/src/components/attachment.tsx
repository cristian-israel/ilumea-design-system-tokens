import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ButtonHTMLAttributes, HTMLAttributes } from 'react'

import { cn } from '../lib/cn'
import { Button, type ButtonProps } from './button'

export type AttachmentState = 'idle' | 'uploading' | 'processing' | 'error' | 'done'

const attachmentVariants = cva(
  'group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 rounded-xl border border-border bg-card text-card-foreground transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-[>a,>button]:hover:bg-muted data-[state=error]:border-destructive data-[state=idle]:border-dashed',
  {
    variants: {
      size: {
        default:
          'gap-2 text-label has-data-[slot=attachment-content]:px-2.5 has-data-[slot=attachment-content]:py-2 has-data-[slot=attachment-media]:p-2',
        sm: 'gap-2 text-caption has-data-[slot=attachment-content]:px-2 has-data-[slot=attachment-content]:py-1.5 has-data-[slot=attachment-media]:p-1.5',
        xs: 'gap-1.5 rounded-lg text-caption has-data-[slot=attachment-content]:px-1.5 has-data-[slot=attachment-content]:py-1 has-data-[slot=attachment-media]:p-1',
      },
      orientation: {
        horizontal: 'min-w-40 items-center',
        vertical: 'w-24 flex-col has-data-[slot=attachment-content]:w-28',
      },
    },
    defaultVariants: {
      size: 'default',
      orientation: 'horizontal',
    },
  },
)

const attachmentMediaVariants = cva(
  'relative flex aspect-square w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-foreground group-data-[orientation=vertical]/attachment:w-full group-data-[size=sm]/attachment:w-8 group-data-[size=xs]/attachment:w-7 group-data-[size=xs]/attachment:rounded-md group-data-[state=error]/attachment:bg-destructive-subtle group-data-[state=error]/attachment:text-destructive [&_svg]:pointer-events-none [&_svg:not([class*=size-])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*=size-])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*=size-])]:size-3.5',
  {
    variants: {
      variant: {
        icon: '',
        image:
          'opacity-60 group-data-[state=done]/attachment:opacity-100 group-data-[state=idle]/attachment:opacity-100 *:[img]:aspect-square *:[img]:w-full *:[img]:object-cover',
      },
    },
    defaultVariants: {
      variant: 'icon',
    },
  },
)

const titleShimmer =
  'group-data-[state=uploading]/attachment:bg-[linear-gradient(90deg,var(--muted-foreground),var(--foreground),var(--muted-foreground))] group-data-[state=uploading]/attachment:bg-[length:200%_100%] group-data-[state=uploading]/attachment:bg-clip-text group-data-[state=uploading]/attachment:text-transparent group-data-[state=uploading]/attachment:animate-[ilumea-attachment-shimmer_1.4s_linear_infinite] group-data-[state=uploading]/attachment:motion-reduce:animate-none group-data-[state=uploading]/attachment:motion-reduce:bg-none group-data-[state=uploading]/attachment:motion-reduce:text-foreground group-data-[state=processing]/attachment:bg-[linear-gradient(90deg,var(--muted-foreground),var(--foreground),var(--muted-foreground))] group-data-[state=processing]/attachment:bg-[length:200%_100%] group-data-[state=processing]/attachment:bg-clip-text group-data-[state=processing]/attachment:text-transparent group-data-[state=processing]/attachment:animate-[ilumea-attachment-shimmer_1.4s_linear_infinite] group-data-[state=processing]/attachment:motion-reduce:animate-none group-data-[state=processing]/attachment:motion-reduce:bg-none group-data-[state=processing]/attachment:motion-reduce:text-foreground'

export type AttachmentProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof attachmentVariants> & {
    state?: AttachmentState
  }

export function Attachment({
  className,
  state = 'done',
  size = 'default',
  orientation = 'horizontal',
  ...props
}: AttachmentProps) {
  return (
    <div
      data-slot="attachment"
      data-state={state}
      data-size={size}
      data-orientation={orientation}
      className={cn(attachmentVariants({ size, orientation }), className)}
      {...props}
    />
  )
}

export type AttachmentMediaProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof attachmentMediaVariants>

export function AttachmentMedia({ className, variant = 'icon', ...props }: AttachmentMediaProps) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(attachmentMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

export function AttachmentContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="attachment-content"
      className={cn('min-w-0 flex-1 group-data-[orientation=vertical]/attachment:px-1', className)}
      {...props}
    />
  )
}

export function AttachmentTitle({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="attachment-title"
      className={cn('block min-w-0 truncate font-medium', titleShimmer, className)}
      {...props}
    />
  )
}

export function AttachmentDescription({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-slot="attachment-description"
      className={cn(
        'block min-w-0 truncate text-muted-foreground group-data-[state=error]/attachment:text-destructive',
        className,
      )}
      {...props}
    />
  )
}

export function AttachmentActions({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="attachment-actions"
      className={cn(
        'relative z-10 ml-auto flex shrink-0 items-center gap-1 group-data-[orientation=vertical]/attachment:ml-0',
        className,
      )}
      {...props}
    />
  )
}

export function AttachmentAction({ className, variant = 'ghost', size = 'icon-xs', ...props }: ButtonProps) {
  return (
    <Button
      data-slot="attachment-action"
      variant={variant}
      size={size}
      className={cn(className)}
      {...props}
    />
  )
}

export type AttachmentTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean
}

export function AttachmentTrigger({ className, asChild = false, type, ...props }: AttachmentTriggerProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="attachment-trigger"
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(
        'absolute inset-0 z-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
      {...props}
    />
  )
}

export function AttachmentGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="attachment-group"
      className={cn('flex w-full min-w-0 snap-x gap-2 overflow-x-auto', className)}
      {...props}
    />
  )
}
